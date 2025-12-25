import { Body, Controller, Get, Post, Query, Req } from "@nestjs/common";
import { Request } from "express";
import { OffersService } from "./offers.service";

@Controller("offers")
export class OffersController {
  constructor(private readonly service: OffersService) {}

  @Get()
  async findAll(
    @Req() req: Request,
    @Query("page") page?: number,
    @Query("pageSize") pageSize?: number,
    @Query("langCode") langCode?: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    return await this.service.findAll({
      tenantId,
      page,
      pageSize,
      langCode,
    });
  }

  @Get("/active-and-expired-offers")
  async getAllActiveAndExpiredOffers(
    @Req() req: Request,
    @Query("langCode") langCode?: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    return await this.service.getAllActiveAndExpiredOffers({
      tenantId,
      langCode,
    });
  }

  // ✅ NEW API
  @Post("/single-offer")
  async getSingleOffer(
    @Req() req: Request,
    @Body("offer_id") offerId: string,
    @Body("customer_id") customerId: string,
    @Body("langCode") langCode?: string,
  ) {
    const tenantId = req["tenant_id"] as string;

    return await this.service.getSingleOffer({
      tenantId,
      offerId,
      customerId,
      langCode,
    });
  }
}
