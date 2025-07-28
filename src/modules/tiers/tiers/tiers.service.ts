/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from "@nestjs/common";
import axiosClient from "src/common/axios-client";

type Tier = {
  id: number;
  tenant_id: number;
  business_unit_id: number;
  name: string;
  level: number;
};

@Injectable()
export class TiersService {
  async createTier(payload, token) {
    try {
      const response = await axiosClient.post(`/tiers`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "user-secret": token,
        },
      });
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while creating tier:",
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || "Failed to create tier",
      );
    }
  }

  async findAll(business_unit_id: string) {
    try {
      const response = await axiosClient.get(
        `/tiers/business-unit/${business_unit_id}`,
      );
      const tiers = response?.data ? (response?.data?.tiers as Tier[]) : [];
      const grouped: Record<number, Tier[]> = tiers.reduce(
        (acc, tier) => {
          const buId = tier.business_unit_id;
          if (!acc[buId]) {
            acc[buId] = [];
          }
          acc[buId].push(tier);
          return acc;
        },
        {} as Record<number, Tier[]>,
      );
      return grouped;
    } catch (error: any) {
      console.error(
        "Error fetching tiers:",
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch tiers",
      );
    }
  }

  async getAllTierBenefits(client_id: number) {
    try {
      const response = await axiosClient.get(`/tiers/${client_id}/benefits`);
      return response.data; // or return response.data.benefits if you wrap it
    } catch (error: any) {
      console.error(
        "Error fetching tier benefits:",
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch tier benefits",
      );
    }
  }

  async getCurrentCustomerTier(customerId: number) {
    try {
      const response = await axiosClient.get(
        `/tiers/customer/${customerId}/tier`,
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching current customer tier:",
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch customer tier",
      );
    }
  }
}
