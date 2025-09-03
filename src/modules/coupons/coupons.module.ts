import { Module } from "@nestjs/common";
import { CouponsController } from "./coupons/coupons.controller";
import { CouponsService } from "./coupons/coupons.service";
import { TiersService } from "../petromin_it/tiers/tiers/tiers.service";

@Module({
  controllers: [CouponsController],
  providers: [CouponsService, TiersService],
})
export class CouponsModule {}
