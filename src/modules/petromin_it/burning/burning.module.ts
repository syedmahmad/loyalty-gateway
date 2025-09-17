import { Module } from "@nestjs/common";
import { BurningService } from "./burning/burning.service";
import { BurningController } from "./burning/burning.controller";

@Module({
  controllers: [BurningController],
  providers: [BurningService],
})
export class BurningModule {}
