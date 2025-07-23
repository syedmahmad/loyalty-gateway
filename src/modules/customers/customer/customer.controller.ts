/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { CustomerService } from "./customer.service";
import { BulkCreateCustomerDto } from "../dto/create-customer.dto";
import { TenantMapper } from "src/mappers/tenantMapper";

@Controller("customer")
export class CustomerController {
  constructor(private readonly service: CustomerService) {}
  @Get("/scan-qr/:uuid")
  async scanQr(@Req() req: Request, @Param("uuid") uuid: number) {
    return await this.service.scanQr(req, uuid);
  }

  @Post("/sync")
  async syc(@Req() req: Request, @Body() dto: BulkCreateCustomerDto) {
    const tenant: string = req["tenant"];
    const mapper = new TenantMapper(tenant);
    const mappedPayload = mapper.createCustomer(dto);
    return this.service.syncCustomer(req, mappedPayload);
  }

  @Post("earn-burn")
  async earnAndBurnPoints(@Req() req: Request, @Body() body: any) {
    // const tenant: string = req["tenant"];
    return this.service.earnAndBurnPoints(body);
  }
}
