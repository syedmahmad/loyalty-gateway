/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// burning.service.ts
import { Injectable, HttpException } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class BurningService {
  private readonly baseUrl = `${process.env.API_BASE_URL}/burning`;
  // 👆 make sure API_BASE_URL points to your burning microservice

  constructor() {}

  async getCustomerData(body: any) {
    try {
      console.log("getCustomerData//////////////", body?.customer_phone_number);
      const res = await axios.post(`${this.baseUrl}/getCustomerData`, body);
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to fetch customer data",
        error.response?.status || 500,
      );
    }
  }

  async burnTransaction(body: any) {
    try {
      const res = await axios.post(`${this.baseUrl}/request-transaction`, body);
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to process burn transaction",
        error.response?.status || 500,
      );
    }
  }

  async confirmBurnTransaction(body: any) {
    try {
      const res = await axios.post(`${this.baseUrl}/confirm-transaction`, body);
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to confirm burn transaction",
        error.response?.status || 500,
      );
    }
  }

  /**
   * App calls this — no MAC JWT needed.
   * Forwards the generate request directly to the loyalty API.
   */
  async generateOtp(body: any) {
    try {
      const res = await axios.post(`${this.baseUrl}/otp/generate`, body);
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to generate OTP",
        error.response?.status || 500,
      );
    }
  }

  /**
   * MAC calls this — Rusty JWT validated in the controller before reaching here.
   * Forwards the verify request directly to the loyalty API.
   */
  async verifyOtp(body: any) {
    try {
      const res = await axios.post(`${this.baseUrl}/otp/verify`, body);
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to verify OTP",
        error.response?.status || 500,
      );
    }
  }
}
