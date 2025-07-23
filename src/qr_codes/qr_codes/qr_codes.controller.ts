/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Controller, Get, Param, Res } from "@nestjs/common";
import { QrCodesService } from "./qr_codes.service";

@Controller("qrcodes")
export class QrCodesController {
  constructor(private readonly service: QrCodesService) {}

  @Get("qr/:shortId")
  async showQr(@Param("shortId") shortId: string, @Res() res: Response) {
    return await this.service.showQr(shortId, res);
  }
}
