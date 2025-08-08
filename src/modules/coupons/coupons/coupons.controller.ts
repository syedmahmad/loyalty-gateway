import { Body, Controller, Get, Req } from "@nestjs/common";
import { CouponsService } from "./coupons.service";
import { Request } from "express";

@Controller("coupons")
export class CouponsController {
  constructor(private readonly service: CouponsService) {}

  @Get("/redeem")
  async redeemCoupon(@Req() req: Request, @Body() body: any) {
    //const tenant: string = req['tenant'];

    return await this.service.redeemCoupon(body);
  }

  @Get("")
  async findAll(@Req() req: Request) {
    const { ["x-tenant-id"]: tenantId } = req.headers;

    return await this.service.findAll(
      Array.isArray(tenantId) ? tenantId[0] : tenantId,
    );
  }
}
