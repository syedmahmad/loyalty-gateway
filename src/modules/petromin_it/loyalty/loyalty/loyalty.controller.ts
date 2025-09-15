import { Body, Controller, Get, Param, Post, Query, Req } from "@nestjs/common";
import { LoyaltyService } from "./loyalty.service";
import { EarnLoyaltyDto } from "../dto/earn-loyalty.dto";
import { BurnLoyaltyDto } from "src/modules/petromin_it/loyalty/dto/burn-loyalty.dto";
import { BurnTransactionDto } from "../dto/burn-transaction.dto";
import { SyncTransactionsDto } from "../dto/sync-transactions.dto";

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
    @Body() burnTransactionDto: BurnTransactionDto
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.burnTransaction(
      burnTransactionDto,
      tenantId,
      BUId
    );
  }

  @Get("earn-history/:customerId")
  async earnHistory(
    @Req() req: Request,
    @Param("customerId") customerId: string,
    @Query("page") page: number,
    @Query("pageSize") pageSize: number
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.earnHistory(
      customerId,
      tenantId,
      BUId,
      page,
      pageSize
    );
  }

  @Get("burn-history/:customerId")
  async burnHistory(
    @Req() req: Request,
    @Param("customerId") customerId: string,
    @Query("page") page: number,
    @Query("pageSize") pageSize: number
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.burnHistory(
      customerId,
      tenantId,
      BUId,
      page,
      pageSize
    );
  }

  @Get("transaction-history/:customerId")
  async transactionHistory(
    @Req() req: Request,
    @Param("customerId") customerId: string,
    @Query("page") page: number,
    @Query("pageSize") pageSize: number
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.transactionHistory(
      customerId,
      tenantId,
      BUId,
      page,
      pageSize
    );
  }

  @Post("sync/transactions")
  async syncTransactions(
    @Req() req: Request,
    @Body() syncTransactionsDto: any
  ) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.loyaltyService.syncTransactions(
      syncTransactionsDto,
      tenantId,
      BUId
    );
  }
}
