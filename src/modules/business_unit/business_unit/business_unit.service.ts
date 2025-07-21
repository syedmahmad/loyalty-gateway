/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import axiosClient from "src/common/axios-client";

@Injectable()
export class BusinessUnitService {
  async getSingleBusinessUnit(businessUnitUuId) {
    try {
      const response = await axiosClient.get(
        `/business-units/tanant-info/${businessUnitUuId}`
      );
      return response?.data;
    } catch (error: any) {
      console.error(
        "Error fetching business unit:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to fetch business unit"
      );
    }
  }

  // This runs every 5 seconds
  @Cron(CronExpression.EVERY_5_SECONDS)
  handleCron() {
    // console.log("Hello World! From Cron Job");
  }
}
