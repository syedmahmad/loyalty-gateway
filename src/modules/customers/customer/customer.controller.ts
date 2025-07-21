import { Controller, Get, Param, Req } from "@nestjs/common";
import { CustomerService } from "./customer.service";

@Controller("customer")
export class CustomerController {
  constructor(private readonly service: CustomerService) {}
  @Get("/scan-qr/:uuid")
  async scanQr(@Req() req: Request, @Param("uuid") uuid: number) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.service.scanQr(req, uuid);
  }
}
