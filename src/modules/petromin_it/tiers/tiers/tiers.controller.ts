/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Controller, Get, Param, Req } from "@nestjs/common";
import { Request } from "express";
import { TiersService } from "./tiers.service";
import { CustomerIdParamDto } from "../dto/tiers.dto";

@Controller("tiers")
export class TiersController {
  constructor(private readonly tiersService: TiersService) {}

  @Get("/benefits/:customerId")
  async myRewards(@Req() req: Request, @Param() params: CustomerIdParamDto) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return await this.tiersService.tierBenefits(
      params.customerId,
      tenantId,
      BUId
    );
  }
}
