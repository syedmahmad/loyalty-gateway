/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import axiosClient from "src/common/axios-client";
import { DataSource } from "typeorm";

@Injectable()
export class CustomerService {
  constructor(private readonly dataSource: DataSource) {}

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
      return response.data;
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
    const customerQuery = `SELECT 
      cus.*,
      wlt.id as wallet_id,
      wlt.*
      FROM customer cus
      JOIN wallet wlt ON wlt.customer_id = cus.id
      WHERE cus.uuid = ?`;
    const customerInfo = await this.dataSource.query(customerQuery, [
      bodyPayload.customer_id,
    ]);
    const customer = customerInfo[0];
    if (!customer) {
      throw new NotFoundException("Customer not found");
    }

    const customerTransactionQuery = `SELECT * FROM wallet_transaction WHERE business_unit_id = ? AND wallet_id = ? AND source_type = ?`;
    const transactionInfo = await this.dataSource.query(
      customerTransactionQuery,
      [customer?.business_unit_id, customer?.wallet_id, bodyPayload?.event]
    );

    if (transactionInfo.length) {
      throw new BadRequestException("Already rewarded");
    }

    let matchedRule = await this.resolveRuleByEvent(bodyPayload.event, false);

    if (!matchedRule) {
      // Fallback: try to match from active campaigns
      matchedRule = await this.resolveRuleByEvent(bodyPayload.event, true);
    }

    if (!matchedRule) {
      throw new BadRequestException("No rule found for event.");
    }

    const earnPoints = matchedRule?.reward_points || 0;

    // Update points: earn - burn
    const customerWalletPayload: any = {
      customer_id: customer?.id,
      business_unit_id: customer?.business_unit_id,
      wallet_id: customer?.wallet_id,
      type: "earn",
      amount: earnPoints,
      status: "active",
      source_type: matchedRule.event_triggerer,
      source_id: matchedRule.id,
    };

    try {
      const response = await axiosClient.post(
        `/wallets/create-transaction`,
        customerWalletPayload
      );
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

  async resolveRuleByEvent(event: string, useCampaign: boolean = false) {
    let rulesQuery: string;
    let rulesParams: any[];

    if (useCampaign) {
      rulesQuery = `
      SELECT r.* FROM campaigns c
      JOIN campaign_rules cr ON c.id = cr.campaign_id
      JOIN rules r ON cr.rule_id = r.id
      WHERE c.status = ?
    `;
      rulesParams = [1];
    } else {
      rulesQuery = `SELECT * FROM rules WHERE status = ?`;
      rulesParams = [1];
    }

    const rules = await this.dataSource.query(rulesQuery, rulesParams);
    return rules.find((rule) => rule.event_triggerer === event) || null;
  }
}
