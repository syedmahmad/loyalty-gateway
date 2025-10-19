/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
} from "@nestjs/common";
import * as jwt from "jsonwebtoken";
import { LoyaltyService } from "./loyalty.service";
import { EarnLoyaltyDto } from "../dto/earn-loyalty.dto";
import { BurnLoyaltyDto } from "src/modules/petromin_it/loyalty/dto/burn-loyalty.dto";
import { BurnTransactionDto } from "../dto/burn-transaction.dto";

@Controller(["loyalty"])
export class LoyaltyController {
  constructor(private readonly loyaltyService: LoyaltyService) {}

  @Post("earn")
  async earn(@Req() req: Request, @Body() earnLoyaltyDto: EarnLoyaltyDto) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.earn(earnLoyaltyDto, tenantId, BUId);
  }

  @Post("burn")
  async burn(@Req() req: Request, @Body() burnLoyaltyDto: BurnLoyaltyDto) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.burn(burnLoyaltyDto, tenantId, BUId);
  }

  @Post("/transaction/burn")
  async burnTransaction(
    @Req() req: Request,
    @Body() burnTransactionDto: BurnTransactionDto,
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.burnTransaction(
      burnTransactionDto,
      tenantId,
      BUId,
    );
  }

  @Get("earn-history/:customerId")
  async earnHistory(
    @Req() req: Request,
    @Param("customerId") customerId: string,
    @Query("page") page: number,
    @Query("pageSize") pageSize: number,
    @Query("language_code") language_code: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.earnHistory(
      customerId,
      tenantId,
      BUId,
      page,
      pageSize,
      language_code,
    );
  }

  @Get("burn-history/:customerId")
  async burnHistory(
    @Req() req: Request,
    @Param("customerId") customerId: string,
    @Query("page") page: number,
    @Query("pageSize") pageSize: number,
    @Query("language_code") language_code: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.burnHistory(
      customerId,
      tenantId,
      BUId,
      page,
      pageSize,
      language_code,
    );
  }

  @Get("transaction-history/:customerId")
  async transactionHistory(
    @Req() req: Request,
    @Param("customerId") customerId: string,
    @Query("page") page: number,
    @Query("pageSize") pageSize: number,
    @Query("language_code") language_code: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.transactionHistory(
      customerId,
      tenantId,
      BUId,
      page,
      pageSize,
      language_code,
    );
  }

  @Post("sync/transactions")
  async syncTransactions(
    @Req() req: Request,
    @Body() syncTransactionsDto: any,
  ) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];
    try {
      const decoded: any = jwt.decode(token);
      if (!decoded || !decoded.name || decoded.name !== "Rusty") {
        throw new UnauthorizedException("Invalid token in payload");
      }

      return this.loyaltyService.syncTransactions(syncTransactionsDto, token);
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }

  @Post("sync/gvr-transactions")
  async syncGVRTransactions(@Body() syncTransactionsDto: any) {
    return this.loyaltyService.syncGvrTransactions(syncTransactionsDto);
  }

  @Post("sync/service-job")
  async syncServiceJob(@Req() req: Request, @Body() payload: any) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];
    try {
      const decoded: any = jwt.decode(token);
      if (!decoded || !decoded.name || decoded.name !== "Rusty") {
        throw new UnauthorizedException("Invalid token in payload");
      }

      return await this.loyaltyService.syncServiceJob(payload, token);
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }

  @Get("sync/timestamp")
  async getLatestTimeStamp(@Req() req: Request) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];
    try {
      const decoded: any = jwt.decode(token);
      if (!decoded || !decoded.name || decoded.name !== "Rusty") {
        throw new UnauthorizedException("Invalid token in payload");
      }

      return this.loyaltyService.getLatestTimeStamp(token);
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }

  @Get("translations")
  getTranslations(@Query("language_code") language_code: string = "en") {
    return this.loyaltyService.getTranslations(language_code);
  }
}
