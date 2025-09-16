/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class RuleService {
  constructor() {}

  async getEventBasedRule(tenantId: string, businessUnitId: string) {
    const url = `/rules/event-based/${tenantId}/${businessUnitId}`;

    try {
      const response = await axios.get(url);

      return response.data; // ✅ whatever your endpoint returns
    } catch (error) {
      throw new Error(`Failed to fetch rule from ${url}: ${error.message}`);
    }
  }
}
