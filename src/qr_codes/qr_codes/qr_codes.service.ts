/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class QrCodesService {
  constructor(private readonly dataSource: DataSource) {}
  async showQr(shortId: string, res: any) {
    try {
      const query = `SELECT * FROM qr_codes WHERE short_id  = ?`;
      const result = await this.dataSource.query(query, [shortId]);

      const base64 = result[0].qr_code_base64.replace(
        /^data:image\/png;base64,/,
        ""
      );
      const buffer = Buffer.from(base64, "base64");
      res.setHeader("Content-Type", "image/png");
      res.send(buffer);
    } catch (error: any) {
      console.error(
        "Error fetching while QR",
        error?.response?.data || error.message
      );
      throw new Error(error?.response?.data?.message || "Failed to fetch QR");
    }
  }
}
