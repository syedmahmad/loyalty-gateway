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
    const token = req.headers?.authorization?.replace(/^Bearer\s+/i, "");
    try {
      const response = await axiosClient.post(`/customers`, mappedPayload, {
        headers: {
          "user-secret": token,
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
      WHERE cus.id = ?`;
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

    const rulesQuery = `SELECT * FROM rules WHERE status = ?`;
    const rulesInfo = await this.dataSource.query(rulesQuery, [1]);

    const matchedRule = rulesInfo.find(
      (rule) => rule.event_triggerer === bodyPayload.event
    );

    let earnPoints = 0;
    if (matchedRule) {
      switch (matchedRule?.event_triggerer) {
        case "signup":
          earnPoints = matchedRule?.reward_points || 0;
          break;

        case "birthday":
          {
            const today = new Date();
            const todaysDateMonth = `${today.getMonth() + 1}-${today.getDate()}`;

            const dob = new Date(customer.DOB);
            const customerBdayDateMonth = `${dob.getMonth() + 1}-${dob.getDate()}`;

            if (todaysDateMonth === customerBdayDateMonth) {
              earnPoints = matchedRule?.reward_points || 0;
            }
          }
          break;

        default:
          break;
      }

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
          `/wallets/transactions`,
          customerWalletPayload
        );
        return response.data;
      } catch (error: any) {
        const message =
          error?.response?.data?.message ||
          "Failed to get customer wallet info";
        const status = error?.response?.status || 500;

        if (status >= 400 && status < 500) {
          throw new BadRequestException(message);
        }

        throw new InternalServerErrorException(message);
      }
    }

    throw new BadRequestException("Event not found");
  }
}
