import { Body, Controller, Post, Req } from "@nestjs/common";
import { LoyaltyService } from "./loyalty.service";
import { EarnLoyaltyDto } from "../dto/earn-loyalty.dto";
import { BurnLoyaltyDto } from "src/modules/loyalty/dto/burn-loyalty.dto";

@Controller(["loyalty", "gvr"])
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
}
