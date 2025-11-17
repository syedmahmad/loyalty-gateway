/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// profile.service.ts
import { Injectable, HttpException } from "@nestjs/common";
import axios from "axios";
import { ReferByDto } from "src/modules/petromin_it/profile/dto/profile.dto";

@Injectable()
export class CustomerProfileService {
  private readonly baseUrl = `${process.env.API_BASE_URL}/customers`;
  // ⬆️ adjust base URL according to your setup

  constructor() {}

  async getProfile(customerUuid: string, language_code: string = "en") {
    try {
      const res = await axios.get(
        `${this.baseUrl}/${customerUuid}/profile?language_code=${language_code}`,
      );
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Profile fetch failed",
        error.response?.status || 500,
      );
    }
  }

  async updateProfile(customerUuid: string, body: any) {
    try {
      const res = await axios.put(
        `${this.baseUrl}/${customerUuid}/profile`,
        body,
      );
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Profile update failed",
        error.response?.status || 500,
      );
    }
  }

  async deleteProfile(customerUuid: string, body: any) {
    try {
      const res = await axios.post(
        `${this.baseUrl}/${customerUuid}/profile`,
        body,
      );
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Profile delete failed",
        error.response?.status || 500,
      );
    }
  }

  async getReferralHistory(customerId: string) {
    const url = `${this.baseUrl}/referral/${customerId}`;
    try {
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to fetch referrral history",
        error.response?.status || 500,
      );
    }
  }

  async UpdateReferralInfo(body: ReferByDto) {
    try {
      const res = await axios.post(
        `${this.baseUrl}/${body.customer_id}/profile/refer-by`,
        body,
      );
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Error updating referral code",
        error.response?.status || 500,
      );
    }
  }
}
