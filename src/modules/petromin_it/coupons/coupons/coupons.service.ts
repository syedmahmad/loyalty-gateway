/* eslint-disable @typescript-eslint/no-unsafe-assignment */

/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { HttpException, Injectable } from "@nestjs/common";
import axios from "axios";
import { CouponSyncDto } from "../dto/coupon-sync.dto";

@Injectable()
export class CouponsService {
  constructor() {}
  async findAll(tenantId: string) {
    try {
      const response = await axios.get(`/coupons/third-party/${tenantId}`);
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching coupons:",
        error?.response?.data || error.message,
      );

      throw new Error(
        error?.response?.data?.message || "Failed to fetch coupons",
      );
    }
  }

  async redeemCoupon(payload) {
    try {
      const response = await axios.post(`/coupons/redeem`, payload);
      return response.data;
    } catch (error: any) {
      // return error.response.data;
      throw error.response?.data || error;
    }
  }

  async earnCoupon(
    customerTransactionLogs: any,
    tenantId: string,
    BUId: string,
  ) {
    try {
      const response = await axios.post(
        "/coupons/earn",
        { ...customerTransactionLogs, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;
      const message = error?.response?.data || "Unexpected error from Earn API";
      throw new (await import("@nestjs/common")).HttpException(message, status);
    }
  }

  async getCustomerCoupons(
    customerId,
    tenantId,
    bUId,
    language_code: string = "en",
  ) {
    try {
      const response = await axios.post(
        `/coupons/customer?language_code=${language_code}`,
        {
          customerId,
          tenantId,
          bUId,
        },
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching coupons:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message: errResponse?.message || "Failed to fetch coupons",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async syncCoupons(
    bodyPayload: CouponSyncDto,
    tenantId: string,
    BUId: string,
  ) {
    try {
      const response = await axios.post(
        "/coupons/sync",
        { ...bodyPayload, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      return response.data;
    } catch (error: any) {
      const status: any = error.response?.status || 500;
      const message =
        error?.response?.data || "Unexpected error from Sync Coupon API";
      throw new (await import("@nestjs/common")).HttpException(message, status);
    }
  }

  async validateCoupon(payload) {
    try {
      const response = await axios.post(`/coupons/validate-coupon`, payload);
      return response.data;
    } catch (error: any) {
      return error.response?.data;
    }
  }
}
