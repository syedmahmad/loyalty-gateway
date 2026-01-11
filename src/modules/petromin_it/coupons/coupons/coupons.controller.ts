import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseInterceptors,
} from "@nestjs/common";
import { CouponsService } from "./coupons.service";
import { Request } from "express";
import { CouponRedeemDto } from "../dto/coupon-redeem.dto";
import { CouponSyncDto } from "../dto/coupon-sync.dto";
import { CouponValidateDto } from "../dto/coupon-validate.dto";
import * as jwt from "jsonwebtoken";
import { CacheTTL } from "@nestjs/cache-manager";
import { RedisCacheInterceptor } from "src/interceptors/redis-cache.interceptor";

@Controller("coupons")
export class CouponsController {
  constructor(private readonly service: CouponsService) {}

  @Post("/redeem")
  async redeemCoupon(@Req() req: Request, @Body() body: CouponRedeemDto) {
    return await this.service.redeemCoupon(body);
  }

  @Get()
  async findAll(@Req() req: Request) {
    const tenantId = req["tenant_id"] as string;
    return await this.service.findAll(tenantId);
  }

  @Post("/earn")
  async earnCoupon(@Req() req: Request, @Body() body: any) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return await this.service.earnCoupon(body, tenantId, BUId);
  }

  @Get("/:customerId/:language_code")
  // mili seconds
  @CacheTTL(43200000)
  @UseInterceptors(RedisCacheInterceptor)
  async getCustomerCoupons(
    @Req() req: Request,
    @Param("customerId") customerId: string,
    @Param("language_code") language_code: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.getCustomerCoupons(
      customerId,
      tenantId,
      bUId,
      language_code,
    );
  }

  @Post("/sync")
  async syncCoupons(@Req() req: Request, @Body() body: CouponSyncDto) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];

    const decoded: any = jwt.decode(token);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (!decoded || !decoded.name || decoded.name !== "Rusty") {
      throw new UnauthorizedException("Invalid token in payload");
    }

    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return await this.service.syncCoupons(body, tenantId, BUId);
  }

  @Post("/validate")
  async validateCoupon(@Body() body: CouponValidateDto) {
    return await this.service.validateCoupon(body);
  }
}
