/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from "@nestjs/common";
import axiosClient from "src/common/axios-client";
import { COUPONTYPES } from "src/config/constants";
import { TiersService } from "src/modules/tiers/tiers/tiers.service";
import { DataSource } from "typeorm";

@Injectable()
export class CouponsService {
  constructor(
    private readonly tierService: TiersService,
    private readonly dataSource: DataSource
  ) {}
  async findAll(client_id: number) {
    try {
      const response = await axiosClient.get(`/coupons/${client_id}`);
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching coupons:",
        error?.response?.data || error.message
      );

      throw new Error(
        error?.response?.data?.message || "Failed to fetch coupons"
      );
    }
  }

  async redeemCoupon(payload) {
    let couponInfo: any = {};
    const {
      customer_id,
      coupon_code,
      original_price,
      product,
      services,
      userVehicle,
    } = payload;
    try {
      const couponQuery = `SELECT 
      coupons.*,
      coupons.conditions as metadata,
      cpn_type.coupon_type as coupon_type
      FROM coupons 
      JOIN coupon_types cpn_type ON cpn_type.id = coupons.coupon_type_id 
      WHERE code = ?`;
      const result = await this.dataSource.query(couponQuery, [coupon_code]);
      couponInfo = result[0];
    } catch (error: any) {
      console.error(
        "Error fetching Coupon:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch Coupon"
      );
    }

    if (!couponInfo) return false;

    let finalAmount = original_price;
    const isCouponEligible = await this.handleAllCouponTypes(
      couponInfo,
      customer_id,
      product,
      original_price,
      services,
      userVehicle
    );

    // Handle TIER_BASED coupon
    if (couponInfo.coupon_type === COUPONTYPES.TIER_BASED) {
      if (!isCouponEligible.value) {
        return {
          success: false,
          couponCode: couponInfo.code,
        };
      }

      finalAmount =
        original_price - (original_price * isCouponEligible.value) / 100;
      return {
        success: true,
        finalAmount,
        discountApplied: original_price - finalAmount,
        couponCode: couponInfo.code,
      };
    }

    let redemeedObj = {};
    if (isCouponEligible) {
      if (couponInfo.discount_type === "fixed_discount") {
        finalAmount = Math.max(original_price - couponInfo.discount_price, 0);
      } else if (couponInfo.discount_type === "percentage_discount") {
        finalAmount =
          original_price - (original_price * couponInfo.discount_price) / 100;
      }

      redemeedObj = {
        success: true,
        finalAmount,
        discountApplied: original_price - finalAmount,
        couponCode: couponInfo.code,
      };

      // Handle REFERRAL coupon
      if (couponInfo.coupon_type === COUPONTYPES.REFERRAL) {
        const conditions = JSON.parse(couponInfo.metadata);
        const condition = conditions.find(
          (singleCondition) => singleCondition.type === "referrerReward"
        );
        redemeedObj["referrerReward"] = Number(condition.value);
      }

      return redemeedObj;
    }

    return { success: false, message: "Coupon not applicable" };
  }

  async handleAllCouponTypes(
    payload,
    customer_id,
    product,
    original_price = 0,
    services = [],
    userVehicle = {}
  ) {
    const { coupon_type, metadata } = payload;
    const conditions = JSON.parse(metadata || "{}");

    switch (coupon_type) {
      case "VEHICLE_SPECIFIC":
        return this.evaluateVehicleSpecific(userVehicle, customer_id, metadata);

      case "USER_SPECIFIC":
        return this.evaluateUserSpecific(customer_id, metadata);

      case "PRODUCT_SPECIFIC":
        return this.evaluateProductSpecific(product, metadata || []);

      case "GEO_TARGETED":
        return this.evaluateGeoTargeted(customer_id, metadata);

      case "SERVICE_BASED":
        return this.evaluateServiceBased(customer_id, metadata, services);

      case "BIRTHDAY":
        return this.evaluateBirthday(customer_id);

      case "REFERRAL":
        return this.evaluateReferral(customer_id, metadata, original_price);

      case "TIER_BASED":
        return this.evaluateTierBased(customer_id, metadata);

      case "CASHBACK":
      case "DISCOUNT":
        return this.evaluateCashback(customer_id, metadata, original_price);

      default:
        return false;
    }
  }

  async evaluateVehicleSpecific(
    userVehicle: any,
    customer_id: string,
    metadata: any
  ) {
    const customer = await this.getCustomerInfo(customer_id);
    if (!customer) return false;

    const conditions = JSON.parse(metadata);
    return conditions.some((condition) => {
      const isMatch =
        (!condition.make || condition.make === userVehicle.make) &&
        (!condition.year || condition.year === userVehicle.year) &&
        (!condition.model || condition.model === userVehicle.model) &&
        (!condition.variant ||
          condition.variant.includes(userVehicle.variant)) &&
        this.evaluateCondition(
          userVehicle[condition.type],
          condition.operator,
          condition.value,
        );

      return isMatch;
    });
  }

  async evaluateUserSpecific(
    customer_id: string,
    metadata: any
  ): Promise<boolean> {
    const customer = await this.getCustomerInfo(customer_id);
    if (!customer) return false;

    const conditions = JSON.parse(metadata);

    for (const condition of conditions) {
      const { type, operator, value } = condition;
      switch (type) {
        case "EMAIL_DOMAIN": {
          const emailDomain = customer.email?.split("@")[1];
          if (!this.evaluateString(emailDomain, operator, value)) return false;
          break;
        }

        case "EMAIL": {
          if (!this.evaluateString(customer.email, operator, value)) {
            return false;
          }
          break;
        }

        case "PHONE_NUMBER": {
          if (!this.evaluateString(customer.phone, operator, value))
            return false;
          break;
        }

        case "NOT_APPLICABLE": {
          return true;
        }

        case "VALIDATE_OTP": {
          return true;
        }

        default:
          return false;
      }
    }

    return true;
  }

  evaluateString(
    customerEmail: string,
    operator: string,
    expected: string
  ): boolean {
    switch (operator) {
      case "==": {
        const expectedEmails = expected.split(",").map((e) => e.trim());
        return expectedEmails.includes(customerEmail);
      }
      case "!=":
        return customerEmail !== expected;

      case ">":
        return customerEmail > expected;

      case "<":
        return customerEmail < expected;

      case ">=":
        return customerEmail >= expected;

      case "<=":
        return customerEmail <= expected;

      default:
        return false;
    }
  }

  evaluateProductSpecific(product: any, metadata: any) {
    const normalizedProductType = (
      product?.type ||
      product?.name ||
      ""
    ).toLowerCase();

    const conditions = JSON.parse(metadata);

    return conditions.some((condition) => {
      return condition.type
        .split(",")
        .map((t: string) => t.toLowerCase().trim())
        .includes(normalizedProductType);
    });
  }

  async evaluateGeoTargeted(customer_id: string, metadata: any) {
    const customer = await this.getCustomerInfo(customer_id);
    if (!customer) return false;

    const metadataArr = JSON.parse(metadata);

    let allowed = false;
    for (const entry of metadataArr) {
      if (!entry?.type) continue;

      const cities = entry.type
        .split(",")
        .map((item: string) => item.trim().toLowerCase())
        .filter(Boolean);

      for (const city of cities) {
        if (city.startsWith("!=")) {
          const blocked = city.replace("!=", "").trim();
          if (customer.city.toLowerCase() === blocked.toLowerCase()) {
            return false;
          }
        } else {
          if (customer.city.toLowerCase() === city.toLowerCase()) {
            allowed = true;
          }
        }
      }
    }

    return allowed;
  }

  async evaluateServiceBased(
    customer_id: string,
    metadata: any,
    services: string[]
  ) {
    const customer = await this.getCustomerInfo(customer_id);
    const customerActivity = await this.getCustomerActivityInfo(customer_id);

    if (!customer) return false;

    const customerTotalServiceCount = customerActivity.length;
    const conditions = JSON.parse(metadata);

    let matchedConditionsCount = 0;
    for (const condition of conditions) {
      if (!condition?.type) continue;
      const { operator, value } = condition;
      const isMatched = this.evaluateCondition(
        customerTotalServiceCount,
        operator,
        value
      );

      if (isMatched) {
        matchedConditionsCount++;
      }
    }

    return matchedConditionsCount > 0;
  }

  async evaluateBirthday(customer_id: string): Promise<boolean> {
    const customer = await this.getCustomerInfo(customer_id);
    if (!customer?.DOB) return false;

    const today = new Date();
    const birthday = new Date(customer.DOB);
    return (
      birthday.getDate() === today.getDate() &&
      birthday.getMonth() === today.getMonth()
    );
  }

  async evaluateReferral(
    customer_id: string,
    metadata: any,
    original_price = 0
  ) {
    const customer = await this.getCustomerInfo(customer_id);
    if (!customer) return false;

    const conditions = JSON.parse(metadata);

    const condition = conditions.find(
      (singleCondition) =>
        singleCondition.type === "referredUserFirstPurchaseMinAmount"
    );

    switch (condition.operator) {
      case "==":
        return original_price == condition.value;
      case "!=":
        return original_price != condition.value;
      case "<":
        return original_price < condition.value;
      case ">":
        return original_price > condition.value;
      case "<=":
        return original_price <= condition.value;
      case ">=":
        return original_price >= condition.value;
      default:
        return false;
    }
  }

  async evaluateTierBased(customer_id: string, metadata: any) {
    const customer = await this.getCustomerInfo(customer_id);
    if (!customer) return false;

    const currentCustomerTier = await this.tierService.getCurrentCustomerTier(
      customer?.id
    );

    const conditions = JSON.parse(metadata);

    // Check tier match first
    const matchedCondition = conditions.find(
      (condition) => condition.tier === currentCustomerTier.tier.id
    );

    if (matchedCondition) {
      return matchedCondition;
    }

    return {};
  }

  async evaluateCashback(customer_id: string, metadata: any, originalPrice) {
    const customer = await this.getCustomerInfo(customer_id);
    if (!customer) return false;

    const conditions = JSON.parse(metadata);

    for (const condition of conditions) {
      const { field, operator, value } = condition;
      if (!this.evaluateCondition(originalPrice, operator, value)) {
        return false;
      }
    }
    return true;
  }

  evaluateCondition(actual: any, operator: string, expected: any): boolean {
    switch (operator) {
      case "==":
        return actual == expected;
      case "!=":
        return actual != expected;
      case ">=":
        return actual >= expected;
      case "<=":
        return actual <= expected;
      case ">":
        return actual > expected;
      case "<":
        return actual < expected;
      default:
        return false;
    }
  }

  async getCustomerInfo(customer_id) {
    try {
      const customerQuery = `SELECT 
      *
      FROM customer
      WHERE uuid = ?`;
      const result = await this.dataSource.query(customerQuery, [customer_id]);
      return result[0];
    } catch (error: any) {
      console.error(
        "Error fetching Customer:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch Customer"
      );
    }
  }

  async getCustomerActivityInfo(customer_id) {
    try {
      const customerQuery = `SELECT 
      *
      FROM customer_activity 
      WHERE customer_uuid = ?`;
      const result = await this.dataSource.query(customerQuery, [customer_id]);
      return result;
    } catch (error: any) {
      console.error(
        "Error fetching Customer Activity:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch Customer Activity"
      );
    }
  }
}
