/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { Injectable } from "@nestjs/common";
import axiosClient from "src/common/axios-client";

@Injectable()
export class RulesService {
  async findAll(tenant_id: string, name: string) {
    try {
      const response = await axiosClient.get(
        `/rules/${tenant_id}/third-party?name=${name}`,
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching rules:",
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch rules",
      );
    }
  }
}
