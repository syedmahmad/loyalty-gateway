/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import axios from "axios";
import { Injectable } from "@nestjs/common";
import { EarnLoyaltyDto } from "../dto/earn-gvr-oyalty.dto";
import { BurnLoyaltyDto } from "src/modules/petromin_it/loyalty/dto/burn-loyalty.dto";

@Injectable()
export class GvrLoyaltyService {
  async earn(earnLoyaltyDto: EarnLoyaltyDto, tenantId: string, BUId: string) {
    try {
      const response = await axios.post(
        "/customers/gvr_earn_with_event",
        { ...earnLoyaltyDto, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      return response.data;
    } catch (error: any) {
      // eslint-disable-next-line
      const status: any = error.response?.status || 500;
      // eslint-disable-next-line
      const message = error?.response?.data || "Unexpected error from Earn API";
      // Make sure HttpException is imported from @nestjs/common
      throw new (await import("@nestjs/common")).HttpException(message, status);
    }
  }

  async burn(burnLoyaltyDto: BurnLoyaltyDto, tenantId: string, BUId: string) {
    try {
      const response = await axios.post(
        "/customers/gvr_burn_with_event",
        { ...burnLoyaltyDto, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      return response.data;
    } catch (error: any) {
      // eslint-disable-next-line
      const status: any = error.response?.status || 500;
      // eslint-disable-next-line
      const message = error?.response?.data || "Unexpected error from Earn API";
      // Make sure HttpException is imported from @nestjs/common
      throw new (await import("@nestjs/common")).HttpException(message, status);
    }
  }
}
