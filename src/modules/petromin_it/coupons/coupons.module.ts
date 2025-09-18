import { Module } from "@nestjs/common";
import { CouponsController } from "./coupons/coupons.controller";
import { CouponsService } from "./coupons/coupons.service";
import { TiersService } from "../tiers/tiers/tiers.service";

@Module({
  controllers: [CouponsController],
  providers: [CouponsService, TiersService],
  exports: [CouponsService],
})
export class CouponsModule {}
