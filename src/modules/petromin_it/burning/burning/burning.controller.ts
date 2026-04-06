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
   * @deprecated POST /burning/otp/generate is no longer part of the active flow.
   *
   * OTP is now generated automatically inside POST /burning/request-transaction
   * and delivered to the customer via push notification. The customer shares the
   * OTP with the cashier who passes it in POST /burning/confirm-transaction as { otp }.
   *
   * This route is kept for backwards compatibility only.
   */
  @Post("otp/generate")
  async generateOtp(@Body() body: any) {
    return await this.burningService.generateOtp(body);
  }

  /**
   * @deprecated POST /burning/otp/verify is no longer part of the active flow.
   *
   * OTP verification is now handled inside POST /burning/confirm-transaction.
   * Pass { transaction_id, burn_point, otp } to confirm-transaction instead.
   *
   * This route is kept for backwards compatibility only.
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
