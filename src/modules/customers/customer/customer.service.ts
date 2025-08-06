/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import axiosClient from "src/common/axios-client";
import { DataSource } from "typeorm";
import * as dayjs from "dayjs";
import { BurnWithCampaignDto } from "../dto/burn-points.dto";
import { TiersService } from "src/modules/tiers/tiers/tiers.service";

@Injectable()
export class CustomerService {
  constructor(
    private readonly tierService: TiersService,
    private readonly dataSource: DataSource
  ) {}

  async scanQr(req: any, uuid: number) {
    try {
      const response = await axiosClient.get(`/customers/single/${uuid}`, {
        headers: {
          "x-business-unit-id": req.headers["x-business-unit-id"],
          "x-tenant-id": req.headers["x-tenant-id"],
        },
      });
      return response.data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to get customer info";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) {
        throw new BadRequestException(message);
      }

      throw new InternalServerErrorException(message);
    }
  }

  async syncCustomer(req, mappedPayload) {
    try {
      const response = await axiosClient.post(`/customers`, mappedPayload, {
        headers: {
          "x-business-unit-id": req.headers["x-business-unit-id"],
          "x-tenant-id": req.headers["x-tenant-id"],
        },
      });

      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const updatedData = response?.data.map((item) => ({
        ...item,
        qr_code_url: `${baseUrl}${item.qr_code_url}`,
      }));

      return updatedData;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to sync customer";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) {
        throw new BadRequestException(message);
      }

      throw new InternalServerErrorException(message);
    }
  }

  async earnPoints(bodyPayload) {
    try {
      const response = await axiosClient.post(`/customers/earn`, bodyPayload);
      return response.data;
    } catch (error: any) {
      return error.response.data;
    }
  }

  async handleCampaignEarning(payload) {
    const {
      customer,
      event_name,
      amount,
      condition,
      order,
      campaign_type,
      campaign_id,
      coupon_info,
    } = payload;
    switch (campaign_type) {
      case "DISCOUNT_POINTS": {
        // Step 1: Resolve matching rule
        const { campaignId, matchedRule } = await this.resolveRuleByEvent(
          customer,
          event_name,
          amount,
          true
        );
        if (!matchedRule) {
          throw new BadRequestException("No rule found for this event.");
        }

        this.validateSpecialConditions(matchedRule, customer, condition);
        await this.checkAlreadyRewaredPoints(
          customer.business_unit_id,
          customer.wallet_id,
          matchedRule
        );
        return this.processTransaction({
          matchedRule,
          customer,
          order,
          source_type:
            matchedRule.rule_type === "dynamic rule"
              ? matchedRule.condition_type
              : matchedRule.event_triggerer,
          campaignId: campaignId,
        });
      }
      case "DISCOUNT_COUPONS": {
        console.log("DISCOUNT_COUPONS :::");
        return await this.handleCampaignCoupons({
          customer_id: customer.id,
          business_unit_id: customer.customer_business_unit_id,
          event_name,
          total_amount: amount,
          wallet_id: customer?.wallet_id,
          order,
          customer_uuid: customer.uuid,
          campaign_id,
          coupon_info,
        });
      }
      default:
        throw new BadRequestException(
          `Unsupported campaign type: ${campaign_type}`
        );
    }
  }

  async handleRuleBasedEarning(payload) {
    const { customer, event_name, amount, condition, order } = payload;

    // Step 1: Resolve matching rule
    const matchedRule = await this.resolveRuleByEvent(
      customer,
      event_name,
      amount,
      false
    );
    if (!matchedRule) {
      throw new BadRequestException("No rule found for this event.");
    }

    this.validateSpecialConditions(matchedRule, customer, condition);
    await this.checkAlreadyRewaredPoints(
      customer?.business_unit_id,
      customer?.wallet_id,
      matchedRule
    );
    return this.processTransaction({
      matchedRule,
      customer,
      order,
      source_type:
        matchedRule.rule_type === "dynamic rule"
          ? matchedRule.condition_type
          : matchedRule.event_triggerer,
    });
  }

  async resolveRuleByEvent(
    customer: any,
    event_name: string,
    amount: number,
    useCampaign: boolean = false
  ) {
    let rulesQuery: string;
    let rulesParams: any[];

    if (useCampaign) {
      return await this.handleCampaignRules({
        customer_id: customer.id,
        business_unit_id: customer.customer_business_unit_id,
        event_name,
        total_amount: amount,
      });
    } else {
      rulesQuery = `SELECT * FROM rules WHERE status = 1 AND rule_type != "burn" AND name = ?`;
      rulesParams = [event_name];
    }

    const rules = await this.dataSource.query(rulesQuery, rulesParams);

    if (rules.length && rules[0].rule_type === "spend and earn" && !amount) {
      throw new BadRequestException(`Amount is required`);
    }

    if (amount) {
      if (amount < rules[0]?.min_amount_spent) {
        throw new BadRequestException(
          `Minimum amount to earn points is ${rules[0].min_amount_spent}`
        );
      }

      return (
        rules.find(
          (rule) =>
            rule.min_amount_spent !== null && rule.min_amount_spent <= amount
        ) || null
      );
    }

    if (event_name) {
      return rules[0];
    }
  }

  async handleCampaignRules(bodyPayload) {
    const { customer_id, business_unit_id, event_name, total_amount } =
      bodyPayload;

    const now = new Date();

    const campaignQuery = `
      SELECT * FROM campaigns
      WHERE name = ? 
        AND active = true 
        AND status = 1 
        AND start_date <= ? 
        AND end_date >= ? 
        AND business_unit_id = ?
      LIMIT 1
    `;
    const campaigns = await this.dataSource.query(campaignQuery, [
      event_name,
      now,
      now,
      business_unit_id,
    ]);
    const campaign = campaigns[0];

    if (!campaign) {
      return false;
    }

    const hasSegmentsQuery = `
      SELECT 1 FROM campaign_customer_segments 
      WHERE campaign_id = ? 
      LIMIT 1
    `;
    const hasSegments = await this.dataSource.query(hasSegmentsQuery, [
      campaign.id,
    ]);

    if (hasSegments.length > 0) {
      const matchQuery = `
        SELECT 1
        FROM campaign_customer_segments ccs
        JOIN customer_segment_members csm 
          ON csm.segment_id = ccs.segment_id
        WHERE ccs.campaign_id = ? AND csm.customer_id = ?
        LIMIT 1
      `;
      const match = await this.dataSource.query(matchQuery, [
        campaign.id,
        customer_id,
      ]);

      if (match.length === 0) {
        throw new ForbiddenException(
          "Customer is not eligible for this campaign"
        );
      }
    }

    const ruleQuery = `
      SELECT r.*
      FROM campaign_rules cr
      JOIN rules r ON r.id = cr.rule_id
      WHERE cr.campaign_id = ? 
        AND r.rule_type != 'burn' 
        AND r.status = 1
      LIMIT 1
    `;

    const rules = await this.dataSource.query(ruleQuery, [
      campaign.id,
      event_name,
    ]);
    const rule = rules[0];

    if (
      rule?.rule_type === "spend and earn" &&
      (total_amount === undefined ||
        total_amount === null ||
        total_amount === "")
    ) {
      throw new BadRequestException(`Amount is required`);
    }

    if (total_amount) {
      if (total_amount < rule?.min_amount_spent) {
        throw new BadRequestException(
          `Minimum amount to earn points is ${rule.min_amount_spent}`
        );
      }
    }

    return { campaignId: campaign.id, matchedRule: rule };
  }

  async handleCampaignCoupons(bodyPayload) {
    const {
      customer_id,
      business_unit_id,
      event_name,
      total_amount,
      wallet_id,
      order,
      customer_uuid,
      campaign_id,
      coupon_info,
    } = bodyPayload;

    const now = new Date();
    const campaignQuery = `
      SELECT * FROM campaigns
      WHERE uuid = ? 
        AND active = true 
        AND status = 1 
        AND start_date <= ? 
        AND end_date >= ? 
        AND business_unit_id = ?
      LIMIT 1
    `;
    const campaigns = await this.dataSource.query(campaignQuery, [
      campaign_id,
      now,
      now,
      business_unit_id,
    ]);
    const campaign = campaigns[0];
    if (!campaign) {
      throw new BadRequestException("Campaign not found");
    }

    const hasSegmentsQuery = `
      SELECT 1 FROM campaign_customer_segments 
      WHERE campaign_id = ? 
      LIMIT 1
    `;
    const hasSegments = await this.dataSource.query(hasSegmentsQuery, [
      campaign.id,
    ]);

    if (hasSegments.length > 0) {
      const matchQuery = `
        SELECT 1
        FROM campaign_customer_segments ccs
        JOIN customer_segment_members csm 
          ON csm.segment_id = ccs.segment_id
        WHERE ccs.campaign_id = ? AND csm.customer_id = ?
        LIMIT 1
      `;
      const match = await this.dataSource.query(matchQuery, [
        campaign.id,
        customer_id,
      ]);

      if (match.length === 0) {
        throw new ForbiddenException(
          "Customer is not eligible for this campaign"
        );
      }
    }

    const couponQuery = `
      SELECT c.*,c_types.coupon_type
      FROM campaign_coupons c_coupos
      JOIN coupons c ON c.id = c_coupos.coupon_id
      JOIN coupon_types c_types ON c_types.id = c.coupon_type_id
      WHERE c_coupos.campaign_id = ? 
        AND c.status = 1
        AND c.uuid = ?
      LIMIT 1
    `;
    const coupons = await this.dataSource.query(couponQuery, [
      campaign.id,
      coupon_info.uuid,
    ]);
    const coupon = coupons[0];
    if (!coupon) {
      throw new BadRequestException("Coupon not found");
    }

    if (coupon?.complex_coupon) {
      const conditions = JSON.parse(coupon?.complex_coupon);
      const result = this.validateCouponConditions(coupon_info, conditions);
      console.log("result ::::", result);
      if (!result.valid) {
        throw new BadRequestException(result.message);
      }
    } else if (coupon?.conditions) {
      console.log("conditions :::", coupon?.conditions);
      const conditions = JSON.parse(coupon?.conditions);
      const result = this.validateSimpleCouponConditions(
        coupon_info,
        conditions
      );
      console.log("result :::", result);
      if (!result.valid) {
        throw new BadRequestException(result.message);
      }
    }

    console.log("coupon :::", coupon);
    return;
    await this.checkAlreadyRewaredCoupons(customer_uuid, coupon.id);
    if (
      (coupon.discount_type === "percentage_discount" &&
        total_amount === undefined) ||
      total_amount === null ||
      total_amount === ""
    ) {
      throw new BadRequestException(`Amount is required11`);
    }

    const earnPoints =
      coupon.discount_type === "fixed_discount"
        ? (coupon.discount_price ?? 0)
        : (total_amount * coupon.discount_price) / 100;

    const customerWalletPayload: any = {
      customer_id: customer_id,
      business_unit_id: business_unit_id,
      wallet_id: wallet_id,
      type: "earn",
      amount: earnPoints,
      status: "active",
      source_type: "coupon",
      source_id: coupon.id,
      description: `Earned ${earnPoints} points (${coupon?.name})`,
    };

    try {
      let orderResponse: any = null;
      if (order) {
        orderResponse = await axiosClient.post(`/wallets/create-order`, {
          ...order,
          wallet_id: wallet_id,
          business_unit_id: business_unit_id,
        });
        orderResponse = orderResponse?.data?.id;
      }

      const response = await axiosClient.post(`/wallets/create-transaction`, {
        ...customerWalletPayload,
        wallet_order_id: orderResponse,
      });

      const customerActivityPayload = {
        customer_uuid: customer_uuid,
        activity_type: "coupon",
        campaign_id: campaign.id,
        coupon_id: coupon.id,
        amount: earnPoints,
      };

      await axiosClient.post(`/customers/activity`, customerActivityPayload);

      return response.data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to get customer wallet info";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) {
        throw new BadRequestException(message);
      }

      throw new InternalServerErrorException(message);
    }
  }

  private validateSpecialConditions(
    matchedRule: any,
    customer: any,
    condition: any
  ) {
    // Birthday
    if (matchedRule.event_triggerer === "birthday") {
      const today = new Date();
      const dob = new Date(customer.DOB);
      const isBirthday =
        today.getDate() === dob.getDate() &&
        today.getMonth() === dob.getMonth();

      if (!isBirthday) {
        throw new BadRequestException(
          "Today is not your birthday, so you're not eligible."
        );
      }
    }

    // Dynamic rule
    if (matchedRule.rule_type === "dynamic rule") {
      if (condition.condition_name !== matchedRule.condition_type) {
        throw new BadRequestException(
          `Expected condition '${matchedRule.condition_type}' but got '${condition.condition_name}'`
        );
      }

      const isValid = this.evaluateDynamicCondition(
        condition.condition_value,
        matchedRule.condition_operator,
        matchedRule.condition_value
      );

      if (!isValid) {
        throw new BadRequestException(
          `Condition '${matchedRule.condition_type}' did not satisfy '${matchedRule.condition_operator} ${matchedRule.condition_value}'`
        );
      }
    }
  }

  private async processTransaction({
    matchedRule,
    customer,
    order,
    source_type,
    campaignId,
  }: {
    matchedRule: any;
    customer: any;
    order?: any;
    source_type: string;
    campaignId?: number;
  }) {
    const earnPoints = matchedRule.reward_points || 0;
    const currentDate = new Date();

    const payload: any = {
      customer_id: customer.id,
      business_unit_id: customer.business_unit_id,
      wallet_id: customer.wallet_id,
      type: "earn",
      amount: earnPoints,
      status: "active",
      source_type,
      source_id: matchedRule.id,
      description: `Earned ${earnPoints} points (${matchedRule.name})`,
    };

    if (matchedRule.validity_after_assignment) {
      payload.expiry_date = dayjs(currentDate)
        .add(Number(matchedRule.validity_after_assignment), "day")
        .format("YYYY-MM-DD");
    }

    try {
      let wallet_order_id: string | null = null;

      if (order) {
        const orderRes = await axiosClient.post(`/wallets/create-order`, {
          ...order,
          wallet_id: customer.wallet_id,
          business_unit_id: customer.business_unit_id,
        });
        wallet_order_id = orderRes?.data?.id || null;
      }

      const transactionRes = await axiosClient.post(
        `/wallets/create-transaction`,
        {
          ...payload,
          wallet_order_id,
        }
      );

      const customerActivityPayload = {
        customer_uuid: customer.uuid,
        activity_type: "rule",
        campaign_id: campaignId ? campaignId : null,
        rule_id: matchedRule.id,
        rule_name: matchedRule.name,
        amount: earnPoints,
      };

      await axiosClient.post(`/customers/activity`, customerActivityPayload);

      return transactionRes.data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to create wallet transaction";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) {
        throw new BadRequestException(message);
      }

      throw new InternalServerErrorException(message);
    }
  }

  async burnPoints(bodyPayload) {
    const { customer_id, event_name, order } =
      bodyPayload;

    const total_amount = Number(order.amount);

    const customerQuery = `SELECT 
      cus.*, 
      wlt.id as wallet_id, 
      wlt.* 
      FROM customer cus 
      JOIN wallet wlt ON wlt.customer_id = cus.id 
      WHERE cus.uuid = ?`;

    const customerInfo = await this.dataSource.query(customerQuery, [
      customer_id,
    ]);
    const customer = customerInfo[0];

    if (!customer) {
      throw new NotFoundException("Customer not found");
    }

    const ruleQuery = `SELECT * FROM rules WHERE status = 1 AND name = ? AND rule_type = 'burn'`;
    const rules = await this.dataSource.query(ruleQuery, [event_name]);
    const rule = rules[0];

    if (!rule) {
      throw new NotFoundException("Burn rule not found");
    }

    // Rule Validations
    if (total_amount < rule.min_amount_spent) {
      throw new BadRequestException(
        `Minimum amount to burn points is ${rule.min_amount_spent}`
      );
    }

    let discountAmount = 0;
    if (rule.burn_type === "FIXED") {
      discountAmount = rule.max_redeemption_points_limit * rule.points_conversion_factor;
    } else if (rule.burn_type === "PERCENTAGE") {
      discountAmount =
        (total_amount * rule.max_burn_percent_on_invoice) / 100;
    } else {
      throw new BadRequestException("Invalid burn type in rule");
    }

    // Wallet Transaction Payload
    const burnPayload: any = {
      customer_id: customer.id,
      business_unit_id: customer.business_unit_id,
      wallet_id: customer.wallet_id,
      type: "burn",
      amount: rule.max_redeemption_points_limit,
      status: "active",
      source_type: rule.name,
      source_id: rule.id,
      description: `Burned ${rule.max_redeemption_points_limit} points for a discount of ${discountAmount} on total amount of ${total_amount}`,
    };

    try {
      await axiosClient.post(`/wallets/create-transaction`, burnPayload);
      const walletQuery = `SELECT * FROM wallet WHERE id = ?`;
      const walletInfo = await this.dataSource.query(walletQuery, [
        customer.wallet_id,
      ]);
      const wallet = walletInfo[0];
      return {
        message: "Burn successful",
        wallet: wallet,
        order: {
          ...order,
          discount: discountAmount,
          payable_amount: total_amount - discountAmount,
        },
      };
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to create burn transaction";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) {
        throw new BadRequestException(message);
      }

      throw new InternalServerErrorException(message);
    }
  }

  evaluateDynamicCondition(
    contextValue: any,
    operator: string,
    conditionValue: any
  ): boolean {
    // Normalize condition value
    if (conditionValue === "true") conditionValue = true;
    else if (conditionValue === "false") conditionValue = false;
    else if (!isNaN(conditionValue) && conditionValue.trim() !== "") {
      conditionValue = Number(conditionValue);
    }

    switch (operator) {
      case "==":
        return contextValue == conditionValue;
      case "!==":
        return contextValue !== conditionValue;
      case ">":
        return contextValue > conditionValue;
      case "<":
        return contextValue < conditionValue;
      case ">=":
        return contextValue >= conditionValue;
      case "<=":
        return contextValue <= conditionValue;
      default:
        console.warn("Unsupported operator:", operator);
        return false;
    }
  }

  async burnPointsWithCampaign(bodyPayload: BurnWithCampaignDto) {
    const { customer_id, campaign_uuid, order, rule_uuid } = bodyPayload;

    const total_amount = Number(order.amount);

    // Step 1: Fetch customer and wallet
    const customerQuery = `
      SELECT cus.*, wlt.id as wallet_id, wlt.*, cus.id as customer_id
      FROM customer cus 
      JOIN wallet wlt ON wlt.customer_id = cus.id 
      WHERE cus.uuid = ?
    `;
    const customerInfo = await this.dataSource.query(customerQuery, [customer_id]);
    const customer = customerInfo[0];
    if (!customer) throw new NotFoundException("Customer not found");

    const currentCustomerTier = await this.tierService.getCurrentCustomerTier(customer?.id);

    // Step 2: Fetch active campaign
    let campaignInfo: any = {};
    try {
      campaignInfo = await axiosClient.get(`/campaigns/third-party/single/${campaign_uuid}`);
    } catch (error: any) {
      console.log("error fetching campaign details", error);
    }

    console.log("campaignInfo", campaignInfo);
    
    const campaign = campaignInfo;
    if (!campaign || !campaign.data) {
      throw new NotFoundException("No active campaign found with this UUID");
    }
    const campaignTiers = campaignInfo?.data?.tiers || [];

    // Step 3: Segment validation
    const hasSegments = await this.dataSource.query(
      `SELECT 1 FROM campaign_customer_segments WHERE campaign_id = ? LIMIT 1`,
      [campaign.id]
    );

    if (hasSegments.length > 0) {
      const matchQuery = `
        SELECT 1
        FROM campaign_customer_segments ccs
        JOIN customer_segment_members csm ON csm.segment_id = ccs.segment_id
        WHERE ccs.campaign_id = ? AND csm.customer_id = ?
        LIMIT 1
      `;
      const match = await this.dataSource.query(matchQuery, [
        campaign.id,
        customer.customer_id,
      ]);
      if (match.length === 0) {
        throw new ForbiddenException("Customer is not eligible for this campaign");
      }
    }

    console.log("campaign.id", campaign.id);
    

    // Step 4: Fetch burn rule
    const ruleQuery = `
      SELECT r.*
      FROM campaign_rules cr
      JOIN rules r ON r.id = cr.rule_id
      WHERE cr.campaign_id = ? 
        AND r.rule_type = 'burn' 
        AND r.status = 1
      LIMIT 1
    `;
    const rules = await this.dataSource.query(ruleQuery, [campaign.id]);
    console.log("rules", rules);
    
    const rule = rules.filter((r) => r.id === rule_uuid)[0] || rules[0];
    if (!rule) throw new NotFoundException("Burn rule not found for this campaign");

    // Step 5: Validate rule conditions
    if (total_amount < rule.min_amount_spent) {
      throw new BadRequestException(
        `Minimum amount to burn is ${rule.min_amount_spent}`
      );
    }

    // Step 6: Determine applicable conversion rate
    let conversionRate = rule.points_conversion_factor;

    if (campaignTiers.length > 0) {
      const matchedTier = campaignTiers.find((ct) => {
        return (
          ct.tier &&
          currentCustomerTier?.tier &&
          ct.tier.name === currentCustomerTier.tier.name &&
          ct.tier.level === currentCustomerTier.tier.level
        );
      });

      if (matchedTier) {
        conversionRate = matchedTier.point_conversion_rate;
      } else {
        throw new ForbiddenException("Customer tier is not eligible for this campaign");
      }
    }

    // Step 7: Calculate points and discount
    let discountAmount = 0;
    let pointsToBurn = 0;

    if (rule.burn_type === "FIXED") {
      pointsToBurn = rule.max_redeemption_points_limit;
      discountAmount = pointsToBurn * conversionRate;
    } else if (rule.burn_type === "PERCENTAGE") {
      discountAmount = (total_amount * rule.max_burn_percent_on_invoice) / 100;
      pointsToBurn = rule.max_redeemption_points_limit;
    } else {
      throw new BadRequestException("Invalid burn type in rule");
    }

    // Step 8: Create burn transaction
    const burnPayload = {
      customer_id: customer.customer_id,
      business_unit_id: customer.business_unit_id,
      wallet_id: customer.wallet_id,
      type: "burn",
      amount: pointsToBurn,
      status: "active",
      source_type: rule.name,
      source_id: rule.id,
      description: `Burned ${pointsToBurn} points for discount of ${discountAmount} on amount ${total_amount}`,
    };

    try {
      let orderResponse: any = null;
      if (order) {
        orderResponse = await axiosClient.post(`/wallets/create-order`, {
          ...order,
          subtotal: total_amount - discountAmount,
          discount: discountAmount,
          wallet_id: customer?.wallet_id,
          business_unit_id: customer?.business_unit_id,
        });
        orderResponse = orderResponse?.data;
      }

      await axiosClient.post(`/wallets/create-transaction`, burnPayload);

      const walletQuery = `SELECT * FROM wallet WHERE id = ?`;
      const walletInfo = await this.dataSource.query(walletQuery, [
        customer.wallet_id,
      ]);
      const wallet = walletInfo[0];
      console.log("orderResponse", orderResponse);

      const updatedOrder = {
        ...orderResponse,
        discount: discountAmount,
        payable_amount: total_amount - discountAmount,
      };

      return {
        message: "Burn successful",
        wallet,
        order: updatedOrder,
      };
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to create burn transaction";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) throw new BadRequestException(message);
      throw new InternalServerErrorException(message);
    }
  }

  async checkAlreadyRewaredPoints(business_unit_id, wallet_id, matchedRule) {
    const { frequency, event_triggerer, rule_type, condition_type } =
      matchedRule;

    const previousRewardsQuery = `
    SELECT * FROM wallet_transaction 
    WHERE business_unit_id = ? AND wallet_id = ?
  `;
    const previousRewards = await this.dataSource.query(previousRewardsQuery, [
      business_unit_id,
      wallet_id,
    ]);

    const currentDate = new Date();

    const isSameYear = (d1: Date, d2: Date) =>
      d1.getFullYear() === d2.getFullYear();

    const isSameDate = (d1: Date, d2: Date) =>
      // d1.toDateString() === d2.toDateString();
      d1.getHours() === d2.getHours() &&
      d1.getMinutes() === d2.getMinutes() &&
      d1.getSeconds() === d2.getSeconds();

    const triggerer =
      rule_type === "dynamic rule" ? condition_type : event_triggerer;

    const hasBeenRewarded = () => {
      if (!previousRewards.length) return false;

      const matchingRewards = previousRewards.filter(
        (reward) => reward.source_type === triggerer
      );

      if (!matchingRewards.length) return false;

      return matchingRewards.some((reward) => {
        const rewardDate = new Date(reward.created_at);

        switch (frequency) {
          case "once": {
            return true;
          }

          case "yearly": {
            return isSameYear(rewardDate, currentDate);
          }

          case "anytime": {
            return isSameDate(rewardDate, currentDate);
          }

          default:
            return false;
        }
      });
    };

    if (hasBeenRewarded()) {
      throw new BadRequestException("Already rewarded");
    }
  }

  async checkAlreadyRewaredCoupons(customer_uuid, coupon_id) {
    const previousRewardsQuery = `
    SELECT * FROM customer_activity 
    WHERE customer_uuid = ? AND coupon_id = ?
  `;
    const previousRewards = await this.dataSource.query(previousRewardsQuery, [
      customer_uuid,
      coupon_id,
    ]);

    if (previousRewards.length) {
      throw new BadRequestException("Already rewarded Coupon");
    }
  }

  validateCouponConditions(couponInfo, couponConditions) {
    const failedConditions: any = [];

    for (const conditionGroup of couponConditions) {
      const { selectedCouponType, dynamicRows } = conditionGroup;

      // Find matching condition group from coupon_info
      const matchingCouponInfo = couponInfo.conditions.find(
        (info) => info.type === selectedCouponType
      );

      if (!matchingCouponInfo) {
        failedConditions.push(
          `No matching condition type found for '${selectedCouponType}'`
        );
        continue;
      }

      console.log("matchingCouponInfo :::", matchingCouponInfo);
      console.log("dynamicRows:::", dynamicRows);

      for (const row of dynamicRows) {
        const matchedRule = matchingCouponInfo.rules.find(
          (rule) =>
            rule.condition_type === row.type &&
            (row.operator === "" && row.value === ""
              ? true
              : rule.operator === row.operator &&
                String(rule.value) === String(row.value))
        );

        if (!matchedRule) {
          failedConditions.push(
            `Condition mismatch in '${selectedCouponType}': Expected condition "${row.type} ${row.operator} ${row.value}"`
          );
        }
      }
    }

    if (failedConditions.length > 0) {
      return {
        valid: false,
        message: `Coupon not applicable: \n${failedConditions.join("\n")}`,
      };
    }

    return { valid: true, message: "Coupon is applicable." };
  }

  validateSimpleCouponConditions(couponInfo, couponConditions) {
    const failedConditions: any = [];

    for (const conditionGroup of couponInfo.conditions) {
      for (const rule of conditionGroup.rules) {
        const matched = couponConditions.find(
          (cond) =>
            cond.type === rule.condition_type &&
            (cond.operator === "" && cond.value === ""
              ? true
              : cond.operator === rule.operator &&
                String(cond.value) === String(rule.value))
        );

        if (!matched) {
          failedConditions.push(
            `Missing condition: "${rule.condition_type} ${rule.operator} ${rule.value}"`
          );
        }
      }
    }

    if (failedConditions.length > 0) {
      return {
        valid: false,
        message: `Coupon not applicable:\n${failedConditions.join("\n")}`,
      };
    }

    return { valid: true, message: "Coupon is applicable." };
  }
}
