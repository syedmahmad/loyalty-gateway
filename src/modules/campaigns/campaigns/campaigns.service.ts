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
  async findAll(client_id: string, name: string) {
    try {
      const response = await axiosClient.get(
        `/campaigns/third-party/${client_id}?name=${name}`,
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

  async getSingleCampaign(campaignUuid) {
    try {
      const response = await axiosClient.get<CampaignResponse>(
        `/campaigns/third-party/single/${campaignUuid}`,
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
