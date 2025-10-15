import { Injectable } from "@nestjs/common";
import axios, { AxiosError } from "axios";

@Injectable()
export class RuleService {
  constructor() {}

  async getEventBasedRule(
    tenantId: string,
    businessUnitId: string,
    customer_id: string,
    language_code: string = "en",
  ) {
    const url = `/rules/event-based/${tenantId}/${businessUnitId}`;
    const params = {
      customer_id: customer_id,
      language_code: language_code,
    };

    try {
      const response = await axios.get(url, { params });

      return response.data; // ✅ whatever your endpoint returns
    } catch (error) {
      // throw new Error(`Failed to fetch rule from ${url}: ${error.message}`);
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Failed to fetch rule from:",
          data?.message ?? error.message,
        );
        throw new Error(data?.message || "Failed to fetch rule from");
      }

      if (error instanceof Error) {
        console.error("Failed to fetch rule from:", error.message);
        throw new Error(error.message);
      }

      throw new Error("Unknown error occurred while getting Rules");
    }
  }
}
