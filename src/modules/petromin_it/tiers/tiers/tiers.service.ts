/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { HttpException, Injectable } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class TiersService {
  async tierBenefits(customerId, tenantId, BUId) {
    try {
      const response = await axios.post(
        `/tiers/benefits`,
        { customerId, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        },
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
