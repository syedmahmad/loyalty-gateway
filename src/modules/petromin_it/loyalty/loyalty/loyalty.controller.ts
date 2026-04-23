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

  @Get("programs")
  async getPrograms(
    @Req() req: Request,
    @Query("customer_phone") customerPhone?: string,
  ) {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      throw new UnauthorizedException("Authorization header is required");
    }
    const token = authHeader.split(" ")[1];
    return this.loyaltyService.getPrograms(token, customerPhone);
  }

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

  /**
   * 📱 MOBILE BANNER API 1: Get pending (unclaimed) points for a logged-in customer.
   *
   * Headers required: x-tenant-id, x-business-unit-id (validated by TenantMiddleware)
   * Request body: { uuid: string }  ← customer uuid from the mobile app session
   *
   * Response: { total_pending_points, invoice_count, invoices: [{ invoice_no, invoice_date, invoice_amount, pending_points }] }
   */
  @Post("pending-points")
  async getPendingPoints(
    @Req() req: Request,
    @Body() body: { customer_id: string },
  ) {
    if (!body?.customer_id) {
      throw new UnauthorizedException("uuid is required");
    }
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    console.log(
      `📱 getPendingPoints — tenant: ${tenantId}, BU: ${BUId}, uuid: ${body.customer_id}`,
    );
    return this.loyaltyService.getPendingPoints(body.customer_id);
  }

  /**
   * 📱 MOBILE BANNER API 2: Claim all pending invoices for a logged-in customer.
   *
   * Headers required: x-tenant-id, x-business-unit-id (validated by TenantMiddleware)
   * Request body: { uuid: string }  ← customer uuid from the mobile app session
   *
   * Response: { total_points_claimed, invoices_claimed, invoices_skipped, invoices_failed }
   */
  @Post("claim-points")
  async claimPoints(
    @Req() req: Request,
    @Body() body: { customer_id: string },
  ) {
    if (!body?.customer_id) {
      throw new UnauthorizedException("uuid is required");
    }
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    console.log(
      `📱 claimPoints — tenant: ${tenantId}, BU: ${BUId}, uuid: ${body.customer_id}`,
    );
    return this.loyaltyService.claimPoints(body.customer_id);
  }

  @Get("translations")
  getTranslations(@Query("language_code") language_code: string = "en") {
    return this.loyaltyService.getTranslations(language_code);
  }

  // ── Checkout APIs ─────────────────────────────────────────────────────────
  // All require: Authorization: Bearer <tenant-api-token>
  // Token is forwarded as-is to the loyalty API — no TenantMiddleware involved.

  @Get("redemption-info")
  async getRedemptionInfo(
    @Req() req: Request,
    @Query("customer_phone") customerPhone: string,
    @Query("program_uuid") programUuid: string,
    @Query("transaction_amount") transactionAmount?: string,
  ) {
    const authHeader = req.headers["authorization"];
    if (!authHeader)
      throw new UnauthorizedException("Authorization header is required");
    const token = authHeader.split(" ")[1];
    const amount =
      transactionAmount !== undefined
        ? parseFloat(transactionAmount)
        : undefined;
    return this.loyaltyService.getRedemptionInfo(
      token,
      customerPhone,
      programUuid,
      amount,
    );
  }

  @Post("request-transaction")
  async requestTransaction(@Req() req: Request, @Body() body: any) {
    const authHeader = req.headers["authorization"];
    if (!authHeader)
      throw new UnauthorizedException("Authorization header is required");
    const token = authHeader.split(" ")[1];
    return this.loyaltyService.requestTransaction(token, body);
  }

  @Post("confirm-transaction")
  async confirmTransaction(@Req() req: Request, @Body() body: any) {
    const authHeader = req.headers["authorization"];
    if (!authHeader)
      throw new UnauthorizedException("Authorization header is required");
    const token = authHeader.split(" ")[1];
    return this.loyaltyService.confirmTransaction(token, body);
  }

  @Post("refund")
  async refund(@Req() req: Request, @Body() body: any) {
    const authHeader = req.headers["authorization"];
    if (!authHeader)
      throw new UnauthorizedException("Authorization header is required");
    const token = authHeader.split(" ")[1];
    return this.loyaltyService.refund(token, body);
  }
}
