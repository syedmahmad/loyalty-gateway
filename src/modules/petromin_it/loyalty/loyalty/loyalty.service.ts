/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import axios from "axios";
import {
  BadRequestException,
  HttpException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EarnLoyaltyDto } from "../dto/earn-loyalty.dto";
import { BurnLoyaltyDto } from "src/modules/petromin_it/loyalty/dto/burn-loyalty.dto";
import { BurnTransactionDto } from "../dto/burn-transaction.dto";
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class LoyaltyService {
  async getPrograms(token: string, customerPhone?: string) {
    try {
      const params = customerPhone ? { customer_phone: customerPhone } : {};
      const response = await axios.get("/loyalty/programs", {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;
      const message = error?.response?.data || "Unexpected error from programs API";
      throw new HttpException(message, status);
    }
  }

  async getRedemptionInfo(
    token: string,
    customerPhone: string,
    programUuid: string,
    transactionAmount?: number,
  ) {
    try {
      const params: any = { customer_phone: customerPhone, program_uuid: programUuid };
      if (transactionAmount !== undefined) params.transaction_amount = transactionAmount;
      const response = await axios.get("/loyalty/redemption-info", {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;
      const message = error?.response?.data || "Unexpected error from redemption-info API";
      throw new HttpException(message, status);
    }
  }

  async requestTransaction(token: string, body: Record<string, any>) {
    try {
      const response = await axios.post("/loyalty/request-transaction", body, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;
      const message = error?.response?.data || "Unexpected error from request-transaction API";
      throw new HttpException(message, status);
    }
  }

  async confirmTransaction(token: string, body: Record<string, any>) {
    try {
      const response = await axios.post("/loyalty/confirm-transaction", body, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;
      const message = error?.response?.data || "Unexpected error from confirm-transaction API";
      throw new HttpException(message, status);
    }
  }

  async refund(token: string, body: Record<string, any>) {
    try {
      const response = await axios.post("/loyalty/refund", body, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;
      const message = error?.response?.data || "Unexpected error from refund API";
      throw new HttpException(message, status);
    }
  }

  async earn(earnLoyaltyDto: EarnLoyaltyDto, tenantId: string, BUId: string) {
    try {
      const response = await axios.post(
        "/customers/earn_with_event",
        { ...earnLoyaltyDto, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;

      const message = error?.response?.data || "Unexpected error from Earn API";
      // Make sure HttpException is imported from @nestjs/common
      throw new (await import("@nestjs/common")).HttpException(message, status);
    }
  }

  async burn(burnLoyaltyDto: BurnLoyaltyDto, tenantId: string, BUId: string) {
    try {
      const response = await axios.post(
        "/customers/burn_with_event",
        { ...burnLoyaltyDto, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;

      const message = error?.response?.data || "Unexpected error from Earn API";
      // Make sure HttpException is imported from @nestjs/common
      throw new (await import("@nestjs/common")).HttpException(message, status);
    }
  }

  async burnTransaction(
    burnTransactionDto: BurnTransactionDto,
    tenantId: string,
    BUId: string,
  ) {
    try {
      const response = await axios.post(
        "/customers/burn-transaction",
        { ...burnTransactionDto, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    } catch (error) {
      console.log("error::::", error);
      const message =
        error?.response?.data?.message || "Failed to get burn info";

      throw new BadRequestException(error?.response?.data || message);
    }
  }

  async earnHistory(
    customerId: string,
    tenantId: string,
    BUId: string,
    page: number,
    pageSize: number,
    language_code: string = "en",
  ) {
    try {
      const response = await axios.post(
        `/customers/earn-history?page=${page}&pageSize=${pageSize}&language_code=${language_code}`,
        {
          customer_id: customerId,
          tenant_id: tenantId,
          business_unit_id: BUId,
        },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to get earn history",
        error.response?.status || 500,
      );
    }
  }

  async burnHistory(
    customerId: string,
    tenantId: string,
    BUId: string,
    page: number,
    pageSize: number,
    language_code: string = "en",
  ) {
    try {
      const response = await axios.post(
        `/customers/burn-history?page=${page}&pageSize=${pageSize}&language_code=${language_code}`,
        {
          customer_id: customerId,
          tenant_id: tenantId,
          business_unit_id: BUId,
        },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to get burn history",
        error.response?.status || 500,
      );
    }
  }

  async transactionHistory(
    customerId: string,
    tenantId: string,
    BUId: string,
    page: number,
    pageSize: number,
    language_code: string = "en",
  ) {
    try {
      const response = await axios.post(
        `/customers/transaction-history?page=${page}&pageSize=${pageSize}&language_code=${language_code}`,
        {
          customer_id: customerId,
          tenant_id: tenantId,
          business_unit_id: BUId,
        },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to get transaction history",
        error.response?.status || 500,
      );
    }
  }

  async syncTransactions(syncTransactionsDto, token: string) {
    try {
      const response = await axios.post(
        "resty-invoices/datamart/bulk-create",
        { ...syncTransactionsDto },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data || "Unexpected error from sync transactions API",
        error.response?.status || 500,
      );
    }
  }

  async syncGvrTransactions(syncTransactionsDto) {
    try {
      const response = await axios.post(
        "gvr-transaction-sync-logs",
        { ...syncTransactionsDto },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data || "Unexpected error from sync transactions API",
        error.response?.status || 500,
      );
    }
  }

  async syncServiceJob(payload: any, token: string) {
    try {
      const response = await axios.post(
        "resty-invoices/mac-sync/service-job",
        { ...payload },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 400;
      const message =
        error?.response?.data || "Unexpected error from service job API";
      throw new (await import("@nestjs/common")).HttpException(message, status);
    }
  }

  async getLatestTimeStamp(token: string) {
    try {
      const response = await axios.get("/resty-invoices/latest-timestamp", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;
      const message =
        error?.response?.data || "Unexpected error from sync transactions API";
      throw new (await import("@nestjs/common")).HttpException(message, status);
    }
  }

  /**
   * 📱 MOBILE BANNER API 1: Get pending (unclaimed) points for a logged-in customer.
   * Calls: POST /resty-invoices/pending-points
   *
   * Returns total pending points + per-invoice breakdown so the app can show the banner.
   */
  async getPendingPoints(uuid: string) {
    try {
      const response = await axios.post(
        "/resty-invoices/pending-points",
        { uuid },
        { headers: { "Content-Type": "application/json" } },
      );
      return response.data;
    } catch (error: any) {
      const status: number = error.response?.status || 500;
      const message =
        error?.response?.data || "Failed to retrieve pending points";
      throw new HttpException(message, status);
    }
  }

  /**
   * 📱 MOBILE BANNER API 2: Claim all pending invoices for a logged-in customer.
   * Calls: POST /resty-invoices/claim-points
   *
   * Claims every unclaimed invoice in one shot: creates wallet transactions,
   * updates wallet balances, sends a single notification.
   */
  async claimPoints(uuid: string) {
    try {
      const response = await axios.post(
        "/resty-invoices/claim-points",
        { uuid },
        { headers: { "Content-Type": "application/json" } },
      );
      return response.data;
    } catch (error: any) {
      const status: number = error.response?.status || 500;
      const message = error?.response?.data || "Failed to claim pending points";
      throw new HttpException(message, status);
    }
  }

  getTranslations(language_code: string = "en") {
    try {
      // Validate language code
      const supportedLanguages = ["en", "ar"];
      if (!supportedLanguages.includes(language_code)) {
        throw new BadRequestException(
          `Unsupported language code: ${language_code}. Supported languages: ${supportedLanguages.join(", ")}`,
        );
      }

      // Construct the path to the translation file - use process.cwd() for more reliable path resolution
      const translationsPath = path.join(
        process.cwd(),
        "src",
        "translations",
        `${language_code}.json`,
      );

      // Check if file exists
      if (!fs.existsSync(translationsPath)) {
        throw new NotFoundException(
          `Translation file not found for language: ${language_code}`,
        );
      }

      // Read and parse the JSON file
      const fileContent = fs.readFileSync(translationsPath, "utf8");
      const translations = JSON.parse(fileContent);

      // Return the translations with tenant and business unit info for logging/tracking purposes
      return {
        language_code,
        translations,
      };
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to load translations",
        error.response?.status || 500,
      );
    }
  }
}
