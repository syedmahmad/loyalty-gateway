/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { Injectable } from "@nestjs/common";
import axios from "axios";
// import axios from "axios";

@Injectable()
export class RulesService {
  async findAll(tenant_id: string, name: string) {
    try {
      const response = await axios.get(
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
