/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { DataSource } from "typeorm";

@Injectable()
export class BusinessUnitService {
  constructor(private readonly dataSource: DataSource) {}
  async getSingleBusinessUnit(businessUnitUuId) {
    try {
      console.log("Business Unit Result1:", businessUnitUuId);
      const query = `SELECT 
        bu.*,
        t.name AS tenant_name,
        t.uuid AS tenant_uuid
      FROM business_units bu
      JOIN tenant t ON t.id = bu.tenant_id
      WHERE bu.uuid = ?`;
      const result = await this.dataSource.query(query, [businessUnitUuId]);
      console.log("Business Unit Result2:", result, businessUnitUuId);
      return result[0];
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
