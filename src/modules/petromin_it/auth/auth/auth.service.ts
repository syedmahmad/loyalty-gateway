/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from "@nestjs/common";
import axios from "axios";
import {
  GetOtpDto,
  VerifyOtpDto,
} from "src/modules/petromin_it/auth/dto/auth.dto";

@Injectable()
export class AuthService {
  constructor() {}

  async getOtp(body: GetOtpDto) {
    try {
      const response = await axios.post("/auth/get-otp", body);
      return response.data;
    } catch (error: any) {
      console.error(
        "Error getting OTP:",

        error?.response?.data || error.message,
      );
      throw new Error(error?.response?.data?.message || "Failed to get OTP");
    }
  }

  async verifyOtp(body: VerifyOtpDto) {
    try {
      const response = await axios.post("/auth/verify-otp", body);
      return response.data;
    } catch (error: any) {
      console.error(
        "Error verifying OTP:",
        error?.response?.data || error.message,
      );
      throw new Error(error?.response?.data?.message || "Failed to verify OTP");
    }
  }
}
