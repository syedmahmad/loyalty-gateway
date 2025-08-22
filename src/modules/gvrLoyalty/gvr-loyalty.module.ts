import { Module } from "@nestjs/common";
import { GvrLoyaltyController } from "./loyalty/gvr-loyalty.controller";
import { GvrLoyaltyService } from "./loyalty/gvr-loyalty.service";

@Module({
  controllers: [GvrLoyaltyController],
  providers: [GvrLoyaltyService],
})
export class GvrLoyaltyModule {}
