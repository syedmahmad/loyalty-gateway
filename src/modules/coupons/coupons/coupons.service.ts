/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from "@nestjs/common";
import axios from "axios";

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
        error?.response?.data || error.message
      );

      throw new Error(
        error?.response?.data?.message || "Failed to fetch coupons"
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
}
