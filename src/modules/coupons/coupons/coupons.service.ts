/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from "@nestjs/common";
import axiosClient from "src/common/axios-client";

@Injectable()
export class CouponsService {
  async findAll(client_id: number) {
    try {
      const response = await axiosClient.get(`/coupons/${client_id}`);
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching coupons:",
        error?.response?.data || error.message,
      );

      throw new Error(
        error?.response?.data?.message || "Failed to fetch coupons",
      );
    }
  }
}
