// burning.controller.ts
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Body,
  Controller,
  Post,
  Req,
  UnauthorizedException,
} from "@nestjs/common";
import { BurningService } from "./burning.service";
import * as jwt from "jsonwebtoken";
import {
  BurnTransactionDto,
  ConfirmBurnDto,
  GetCustomerDataDto,
} from "../dto/burning.dto";

@Controller("burning")
export class BurningController {
  constructor(private readonly burningService: BurningService) {}

  /**
   * POST /burning/getCustomerData
   */
  @Post("getCustomerData")
  async getCustomerData(@Req() req: Request, @Body() body: GetCustomerDataDto) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];

    const decoded: any = jwt.decode(token);
    if (!decoded || !decoded.name || decoded.name !== "Rusty") {
      throw new UnauthorizedException("Invalid token in payload");
    }
    return await this.burningService.getCustomerData(body);
  }

  /**
   * POST /burning/request-transaction
   */
  @Post("request-transaction")
  async burnTransaction(@Req() req: Request, @Body() body: BurnTransactionDto) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];

    const decoded: any = jwt.decode(token);
    if (!decoded || !decoded.name || decoded.name !== "Rusty") {
      throw new UnauthorizedException("Invalid token in payload");
    }
    return await this.burningService.burnTransaction(body);
  }

  /**
   * POST /burning/confirm-transaction
   */
  @Post("confirm-transaction")
  async confirmBurn(@Req() req: Request, @Body() body: ConfirmBurnDto) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];

    const decoded: any = jwt.decode(token);
    if (!decoded || !decoded.name || decoded.name !== "Rusty") {
      throw new UnauthorizedException("Invalid token in payload");
    }
    return await this.burningService.confirmBurnTransaction(body);
  }

  /**
   * POST /burning/otp/generate  (App-facing)
   *
   * Called by the mobile app — no MAC JWT check.
   * TenantMiddleware provides tenant_id and BU_id from headers as usual.
   * Customer selects points on the app screen, app sends this request,
   * and the returned OTP is displayed with a countdown timer.
   */
  @Post("otp/generate")
  async generateOtp(@Body() body: any) {
    return await this.burningService.generateOtp(body);
  }

  /**
   * POST /burning/otp/verify  (MAC-facing)
   *
   * Called by the MAC system — requires Rusty JWT (same as all MAC endpoints).
   * Cashier types the OTP shown on the customer's phone.
   * Returns points_to_burn + discount_amount for MAC to use in request-transaction.
   */
  @Post("otp/verify")
  async verifyOtp(@Req() req: Request, @Body() body: any) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];

    const decoded: any = jwt.decode(token);
    if (!decoded || !decoded.name || decoded.name !== "Rusty") {
      throw new UnauthorizedException("Invalid token in payload");
    }
    return await this.burningService.verifyOtp(body);
  }
}
