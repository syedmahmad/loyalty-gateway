/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class RuleService {
  constructor() {}

  async getEventBasedRule(
    tenantId: string,
    businessUnitId: string,
    language_code: string = "en",
  ) {
    const url = `/rules/event-based/${tenantId}/${businessUnitId}?language_code=${language_code}`;

    try {
      const response = await axios.get(url);

      return response.data; // ✅ whatever your endpoint returns
    } catch (error) {
      throw new Error(`Failed to fetch rule from ${url}: ${error.message}`);
    }
  }
}
