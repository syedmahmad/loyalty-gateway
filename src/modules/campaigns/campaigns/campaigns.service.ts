/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { Injectable } from "@nestjs/common";
import axiosClient from "src/common/axios-client";

interface CampaignResponse {
  description: string;
}

@Injectable()
export class CampaignsService {
  async findAll(tenantId: string, BUId: string, uuid: string) {
    try {
      const response = await axiosClient.get(
        `/campaigns/third-party/${tenantId}/${BUId}?uuid=${uuid}`,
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
