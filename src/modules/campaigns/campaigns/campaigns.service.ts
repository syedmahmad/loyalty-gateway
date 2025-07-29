/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable } from "@nestjs/common";
import axiosClient from "src/common/axios-client";

interface CampaignResponse {
  description: string;
}

@Injectable()
export class CampaignsService {
  async findAll(client_id: number, name: string) {
    try {
      const response = await axiosClient.get(
        `/campaigns/${client_id}?name=${name}`,
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching campaigns:",
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch campaigns",
      );
    }
  }

  async getSingleCampaignBenefits(campaignId) {
    try {
      const response = await axiosClient.get<CampaignResponse>(
        `/campaigns/single/${campaignId}`,
      );
      return {
        success: true,
        data: {
          benenifits: response?.data?.description,
        },
      };
    } catch (error: any) {
      console.error(
        "Error fetching campaign:",
        error?.response?.data || error.message,
      );

      throw new Error(
        error?.response?.data?.message || "Failed to fetch campaign",
      );
    }
  }
}
