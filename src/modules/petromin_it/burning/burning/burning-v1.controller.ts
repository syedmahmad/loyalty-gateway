// burning-v1.controller.ts
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UnauthorizedException,
  UseFilters,
  Version,
} from "@nestjs/common";
import { BurningV1Service } from "./burning-v1.service";
import { BurningV1ExceptionFilter } from "./burning-v1-exception.filter";
import * as jwt from "jsonwebtoken";
import {
  BurnTransactionDto,
  ConfirmBurnDto,
  GetCustomerDataDto,
} from "../dto/burning.dto";

@UseFilters(BurningV1ExceptionFilter)
@Controller("burning")
export class BurningV1Controller {
  constructor(private readonly burningV1Service: BurningV1Service) {}

  /**
   * POST /v1/burning/getCustomerData
   */
  @Version("1")
  @Post("getCustomerData")
  @HttpCode(HttpStatus.OK)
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

    return await this.burningV1Service.getCustomerData(body);
  }

  /**
   * POST /v1/burning/request-transaction
   */
  @Version("1")
  @Post("request-transaction")
  @HttpCode(HttpStatus.OK)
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

    return await this.burningV1Service.burnTransaction(body);
  }

  /**
   * POST /v1/burning/confirm-transaction
   */
  @Version("1")
  @Post("confirm-transaction")
  @HttpCode(HttpStatus.OK)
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

    return await this.burningV1Service.confirmBurnTransaction(body);
  }

  /**
   * POST /v1/burning/otp/generate  (App-facing — no MAC JWT required)
   */
  @Version("1")
  @Post("otp/generate")
  @HttpCode(HttpStatus.OK)
  async generateOtp(@Body() body: any) {
    return await this.burningV1Service.generateOtp(body);
  }

  /**
   * POST /v1/burning/otp/verify  (MAC-facing — requires Rusty JWT)
   */
  @Version("1")
  @Post("otp/verify")
  @HttpCode(HttpStatus.OK)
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

    return await this.burningV1Service.verifyOtp(body);
  }
}
