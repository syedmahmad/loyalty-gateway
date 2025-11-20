/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { HttpException, Injectable } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class CouponsService {
  constructor() {}

  async getCustomerCoupons({
    tenantId,
    bUId,
    customerId,
    product,
    language_code = "en",
  }: {
    tenantId: string;
    bUId: string;
    customerId: string;
    product: string;
    language_code?: string;
  }) {
    try {
      const response = await axios.post(
        `/coupons/customer?language_code=${language_code}`,
        {
          tenantId,
          bUId,
          customerId,
          product,
        }
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching coupons:",
        error?.response?.data || error.message
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message: errResponse?.message || "Failed to fetch coupons",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500
      );
    }
  }

  async couponCriteria({
    tenantId,
    bUId,
    coupon_code,
  }: {
    tenantId: string;
    bUId: string;
    coupon_code: string;
  }) {
    try {
      const response = await axios.post(`/coupons/coupon-criteria`, {
        tenantId,
        bUId,
        coupon_code,
      });
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while getting coupon criteria:",
        error?.response?.data || error.message
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message: errResponse?.message || "Failed to get coupon criteria",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500
      );
    }
  }
}
