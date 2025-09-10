import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { CouponsService } from "./coupons.service";
import { Request } from "express";

@Controller("coupons")
export class CouponsController {
  constructor(private readonly service: CouponsService) {}

  @Post("/redeem")
  async redeemCoupon(@Req() req: Request, @Body() body: any) {
    //const tenant: string = req['tenant'];
    return await this.service.redeemCoupon(body);
  }

  @Get()
  async findAll(@Req() req: Request) {
    // const { ["x-tenant-id"]: tenantId } = req.headers;
    const tenantId = req["tenant_id"] as string;
    return await this.service.findAll(tenantId);
  }

  @Post("/earn")
  async logCustomerTransactions(@Req() req: Request, @Body() body: any) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return await this.service.earnCoupon(body, tenantId, BUId);
  }

  @Get("/:customerId")
  async getCustomerCoupons(
    @Req() req: Request,
    @Param("customerId") customerId: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.getCustomerCoupons(customerId, tenantId, bUId);
  }
}
