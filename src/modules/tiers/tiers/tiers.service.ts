/* eslint-disable @typescript-eslint/no-unsafe-member-access */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { HttpException, Injectable } from "@nestjs/common";
import axios from "axios";

// type Tier = {
//   id: number;
//   tenant_id: number;
//   business_unit_id: number;
//   name: string;
//   level: number;
// };

@Injectable()
export class TiersService {
  async createTier(payload, token) {
    try {
      const response = await axios.post(`/tiers`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "user-secret": token,
        },
      });
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while creating tier:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to create tier"
      );
    }
  }

  async findAll(tenantId: string, businessUnitId: string) {
    try {
      const response = await axios.get(`/tiers/${tenantId}/${businessUnitId}`);

      // Avoid returning the full axios response object to prevent circular structure errors
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching tiers:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch tiers"
      );
    }
  }

  async getAllTierBenefits(client_id: string) {
    try {
      const response = await axios.get(`/tiers/${client_id}/benefits`);
      return response.data; // or return response.data.benefits if you wrap it
    } catch (error: any) {
      console.error(
        "Error fetching tier benefits:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch tier benefits"
      );
    }
  }

  async getCurrentCustomerTier(customerId: number) {
    try {
      const response = await axios.get(`/tiers/customer/${customerId}/tier`);
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching current customer tier:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch customer tier"
      );
    }
  }

  async tierBenefits(customerId, tenantId, BUId) {
    try {
      const response = await axios.post(
        `/tiers/benefits`,
        { customerId, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      return response.data;
    } catch (error) {
      const status = error.response?.status || 500;
      const message =
        error.response?.data || "Unexpected error from my rewards API";
      throw new HttpException(message, status);
    }
  }
}
