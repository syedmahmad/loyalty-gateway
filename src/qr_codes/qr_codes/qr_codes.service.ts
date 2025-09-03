/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { BadRequestException, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import axios from "axios";

@Injectable()
export class QrCodesService {
  constructor(private readonly dataSource: DataSource) {}
  async showQr(shortId: string, res: any) {
    try {
      const response = await axios.get(`/qrcodes/qr/${shortId}`);
      const qrUrl = response.data.qr_code_url;
      const bufferInfo = await axios.get(qrUrl, {
        responseType: "arraybuffer",
      });
      res.setHeader("Content-Type", "image/png");
      res.send(Buffer.from(bufferInfo.data, "binary"));
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to get QR code info";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) {
        throw new BadRequestException(message);
      }
    }
  }
}
