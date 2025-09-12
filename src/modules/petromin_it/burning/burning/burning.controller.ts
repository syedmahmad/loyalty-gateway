// burning.controller.ts
import { Body, Controller, Post } from "@nestjs/common";
import { BurningService } from "./burning.service";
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
  async getCustomerData(@Body() body: GetCustomerDataDto) {
    return await this.burningService.getCustomerData(body);
  }

  /**
   * POST /burning/request-transaction
   */
  @Post("request-transaction")
  async burnTransaction(@Body() body: BurnTransactionDto) {
    return await this.burningService.burnTransaction(body);
  }

  /**
   * POST /burning/confirm-transaction
   */
  @Post("confirm-transaction")
  async confirmBurn(@Body() body: ConfirmBurnDto) {
    return await this.burningService.confirmBurnTransaction(body);
  }
}
