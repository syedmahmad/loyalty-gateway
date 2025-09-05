import { Body, Controller, Post, Req } from "@nestjs/common";
import { GvrLoyaltyService } from "./gvr-loyalty.service";
import { EarnLoyaltyDto } from "../dto/earn-gvr-oyalty.dto";
import { BurnLoyaltyDto } from "src/modules/petromin_it/loyalty/dto/burn-loyalty.dto";

@Controller(["gvr"])
export class GvrLoyaltyController {
  constructor(private readonly gvrloyaltyService: GvrLoyaltyService) {}

  @Post("earn")
  async earn(@Req() req: Request, @Body() earnLoyaltyDto: EarnLoyaltyDto) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.gvrloyaltyService.earn(earnLoyaltyDto, tenantId, BUId);
  }

  @Post("burn")
  async burn(@Req() req: Request, @Body() burnLoyaltyDto: BurnLoyaltyDto) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.gvrloyaltyService.burn(burnLoyaltyDto, tenantId, BUId);
  }
}
