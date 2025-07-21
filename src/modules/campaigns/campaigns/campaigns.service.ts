import { Injectable } from '@nestjs/common';
import axiosClient from 'src/common/axios-client';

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
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return response.data;
    } catch (error: any) {
      console.error(
        'Error fetching campaigns:',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        error?.response?.data || error.message,
      );
      throw new Error(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        error?.response?.data?.message || 'Failed to fetch campaigns',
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
        'Error fetching campaign:',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        error?.response?.data || error.message,
      );

      throw new Error(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        error?.response?.data?.message || 'Failed to fetch campaign',
      );
    }
  }
}
