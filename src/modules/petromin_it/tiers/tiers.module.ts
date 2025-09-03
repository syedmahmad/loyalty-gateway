import { Module } from "@nestjs/common";
import { TiersController } from "./tiers/tiers.controller";
import { TiersService } from "./tiers/tiers.service";

@Module({
  controllers: [TiersController],
  providers: [TiersService],
})
export class TiersModule {}
