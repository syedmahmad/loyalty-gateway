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
   * POST /burning/otp/generate  (App-facing — no MAC JWT required)
   *
   * Customer taps "Generate Redemption Code" on the app screen.
   * The generated OTP is stored unlinked until the cashier calls
   * request-transaction, which links it automatically.
   */
  @Post("otp/generate")
  async generateOtp(@Body() body: any) {
    return await this.burningService.generateOtp(body);
  }

  /**
   * POST /burning/otp/verify  (MAC-facing — requires Rusty JWT)
   *
   * Legacy standalone verify — kept for backwards compatibility.
   * In the current flow, OTP verification happens inside confirm-transaction.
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
