/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { TiersService } from "./tiers.service";
import { Request } from "express";
import { TenantMapper } from "src/mappers/tenantMapper";

@Controller("tiers")
export class TiersController {
  constructor(private readonly tiersService: TiersService) {}

  @Post()
  async createTier(@Req() req: Request, @Body() body: any) {
    const tenant: string = req["tenant"];
    const token = req.headers?.authorization?.replace(/^Bearer\s+/i, "");
    const mapper = new TenantMapper(tenant);
    const mappedPayload = mapper.createTier(body);
    const response = await this.tiersService.createTier(mappedPayload, token);
    return response;
  }

  @Get()
  async findAll(@Req() req: Request) {
    const businessUnitId_header = req.headers["x-business-unit-id"];
    const businessUnitId = Array.isArray(businessUnitId_header)
      ? businessUnitId_header[0]
      : businessUnitId_header;
    if (!businessUnitId) {
      throw new Error("Client ID and Business Unit ID are required");
    }

    return this.tiersService.findAll(businessUnitId);
  }

  @Get(":client_id/benefits")
  async getAllTierBenefits(@Req() req: Request) {
    const tenantUuId = req.headers["x-tenant-id"] as string;
    return await this.tiersService.getAllTierBenefits(tenantUuId);
  }

  @Get("/customer/:customer_id/tier")
  async getCurrentCustomerTier(@Param("customer_id") customerId: number) {
    return await this.tiersService.getCurrentCustomerTier(customerId);
  }
}
