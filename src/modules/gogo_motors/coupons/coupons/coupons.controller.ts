/* eslint-disable prettier/prettier */
import { Controller, Get, Query, Req } from "@nestjs/common";
import { Request } from "express";
import { CouponsService } from "./coupons.service";

@Controller("gogomotor/coupons")
export class CouponsController {
  constructor(private readonly service: CouponsService) {}

  @Get("")
  async findAll(
    @Req() req: Request,
    @Query("customerId") customerId: string,
    @Query("product") product: string,
    @Query("language_code") language_code: string
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.getCustomerCoupons({
      tenantId,
      bUId,
      customerId,
      product,
      language_code,
    });
  }

  @Get("coupon-criteria")
  async couponCriteria(
    @Req() req: Request,
    @Query("coupon_code") coupon_code: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.couponCriteria({
      tenantId,
      bUId,
      coupon_code,
    });
  }
}
