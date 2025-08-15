/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { DataSource } from "typeorm";
import axios from "axios";

@Injectable()
export class BusinessUnitService {
  constructor(private readonly dataSource: DataSource) {}
  async getSingleBusinessUnit(businessUnitUuId) {
    try {
      console.log("Business Unit Result1:", businessUnitUuId);
      const query = `SELECT 
        bu.*,
        t.name AS tenant_name,
        t.id AS tenant_id,
        t.uuid AS tenant_uuid
      FROM business_units bu
      JOIN tenant t ON t.id = bu.tenant_id
      WHERE bu.uuid = ?`;
      const result = await this.dataSource.query(query, [businessUnitUuId]);
      console.log("Business Unit Result2:", result);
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

  async validateCustomerTenant(customerId, tenantId): Promise<boolean> {
    try {
      const response = await axios.get(
        `/customers/validate-customer-tenant/${customerId}/${tenantId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error validating customer tenant:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to validating customer tenant"
      );
    }
  }

  // This runs every 5 seconds
  @Cron(CronExpression.EVERY_5_SECONDS)
  handleCron() {
    // console.log("Hello World! From Cron Job");
  }
}
