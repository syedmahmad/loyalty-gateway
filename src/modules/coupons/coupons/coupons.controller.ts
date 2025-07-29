import { Body, Controller, Get, Param, Req } from "@nestjs/common";
import { CouponsService } from "./coupons.service";
import { Request } from "express";

@Controller("coupons")
export class CouponsController {
  constructor(private readonly service: CouponsService) {}

  @Get("/redeem")
  async redeemCoupon(@Req() req: Request, @Body() body: any) {
    //const tenant: string = req['tenant'];
    //eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.service.redeemCoupon(body);
  }

  @Get("/:client_id")
  async findAll(@Req() req: Request, @Param("client_id") client_id: number) {
    // const tenant: string = req['tenant'];
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.service.findAll(client_id);
  }
}
