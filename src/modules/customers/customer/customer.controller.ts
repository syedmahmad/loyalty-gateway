/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { CustomerService } from "./customer.service";
import { BulkCreateCustomerDto } from "../dto/create-customer.dto";
import { TenantMapper } from "src/mappers/tenantMapper";
import { BurnPointsDto, BurnWithCampaignDto } from "../dto/burn-points.dto";
import { EarnPointsDto } from "../dto/earn-points.dto";

@Controller("customer")
export class CustomerController {
  constructor(private readonly service: CustomerService) {}
  @Get("/scan-qr/:uuid")
  async scanQr(@Req() req: Request, @Param("uuid") uuid: number) {
    return await this.service.scanQr(req, uuid);
  }

  @Post("/sync")
  async syc(@Req() req: Request, @Body() dto: BulkCreateCustomerDto) {
    const tenant: string = req["tenant"];
    const mapper = new TenantMapper(tenant);
    const mappedPayload = mapper.createCustomer(dto);
    return this.service.syncCustomer(req, mappedPayload);
  }

  @Post("earn")
  async earnPoints(@Req() req: Request, @Body() body: EarnPointsDto) {
    return this.service.earnPoints(body);
  }

  @Post("burn")
  async burnPoints(@Body() body: BurnPointsDto) {
    return this.service.burnPoints(body);
  }

  @Post("/burn/with-campaign")
  async burnPointsWithCampaign(@Body() body: BurnWithCampaignDto) {
    return await this.service.burnPointsWithCampaign(body);
  }

  @Get("/rewards/:customerId")
  async myRewards(
    @Req() req: Request,
    @Param("customerId") customerId: string
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return await this.service.myRewards(customerId, tenantId, BUId);
  }
}
