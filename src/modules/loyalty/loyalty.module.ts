import { Module } from "@nestjs/common";
import { LoyaltyController } from "./loyalty/loyalty.controller";
import { LoyaltyService } from "./loyalty/loyalty.service";

@Module({
  controllers: [LoyaltyController],
  providers: [LoyaltyService],
})
export class LoyaltyModule {}
