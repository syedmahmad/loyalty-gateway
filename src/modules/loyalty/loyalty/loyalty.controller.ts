import { Body, Controller, Post } from "@nestjs/common";
import { LoyaltyService } from "./loyalty.service";
import { EarnLoyaltyDto } from "../dto/earn-loyalty.dto";
import { BurnLoyaltyDto } from "src/modules/loyalty/dto/burn-loyalty.dto";

@Controller(["loyalty", "gvr"])
export class LoyaltyController {
  constructor(private readonly loyaltyService: LoyaltyService) {}

  @Post("earn")
  async earn(@Body() earnLoyaltyDto: EarnLoyaltyDto) {
    return this.loyaltyService.earn(earnLoyaltyDto);
  }

  @Post("burn")
  async burn(@Body() burnLoyaltyDto: BurnLoyaltyDto) {
    return this.loyaltyService.burn(burnLoyaltyDto);
  }
}
