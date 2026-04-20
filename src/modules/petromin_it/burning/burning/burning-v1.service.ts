/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, HttpException } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class BurningV1Service {
  private readonly baseUrl = `${process.env.API_BASE_URL}/v1/burning`;

  async getCustomerData(body: any) {
    try {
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
