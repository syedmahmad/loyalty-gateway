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
    // No, you cannot destructure object properties with hyphens directly like this in JavaScript/TypeScript.
    // You must use aliasing with string keys:
    const {
      ["x-tenant-id"]: tenantId,
      ["x-business-unit-id"]: businessUnitId,
    } = req.headers;
    console.log(tenantId, businessUnitId);
    // Argument of type 'string | string[]' is not assignable to parameter of type 'string'.
    // Type 'string[]' is not assignable to type 'string'.
    // This happens because req.headers["x-tenant-id"] and req.headers["x-business-unit-id"] can be either string or string[].
    // To fix, ensure you pass a string (not string[]). For example:
    return this.tiersService.findAll(
      Array.isArray(tenantId) ? tenantId[0] : tenantId,
      Array.isArray(businessUnitId) ? businessUnitId[0] : businessUnitId
    );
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

  @Get("/benefits/:customerId")
  async myRewards(
    @Req() req: Request,
    @Param("customerId") customerId: string
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return await this.tiersService.tierBenefits(customerId, tenantId, BUId);
  }
}
