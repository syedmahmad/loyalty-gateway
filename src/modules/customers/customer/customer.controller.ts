/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { CustomerService } from "./customer.service";
import { BulkCreateCustomerDto } from "../dto/create-customer.dto";

@Controller("customer")
export class CustomerController {
  constructor(private readonly service: CustomerService) {}
  @Get("/scan-qr/:uuid")
  async scanQr(@Req() req: Request, @Param("uuid") uuid: number) {
    return await this.service.scanQr(req, uuid);
  }

  @Post("/sync")
  async syc(@Req() req: Request, @Body() dto: BulkCreateCustomerDto) {
    return this.service.syncCustomer(req, dto);
  }
}
