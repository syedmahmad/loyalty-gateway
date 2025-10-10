/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class OffersService {
  constructor() {}
  async findAll({ tenantId, page = 1, pageSize = 10, langCode = "en" }) {
    try {
      const response = await axios.get(
        `/offers/third-party/${tenantId}?page=${page}&pageSize=${pageSize}&langCode=${langCode}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching offers:",
        error?.response?.data || error.message
      );

      throw new Error(
        error?.response?.data?.message || "Failed to fetch offers"
      );
    }
  }

  async getAllActiveAndExpiredOffers({ tenantId, langCode }) {
    try {
      const response = await axios.get(
        `/offers/active-and-expired-offers/${tenantId}?langCode=${langCode}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching offers:",
        error?.response?.data || error.message
      );

      throw new Error(
        error?.response?.data?.message || "Failed to fetch offers"
      );
    }
  }
}
