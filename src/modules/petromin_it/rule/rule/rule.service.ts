import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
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
        throw new HttpException(
          data?.message || "Failed to fetch rules",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      throw new Error("Unknown error occurred while getting Rules");
    }
  }
}
