import { Module } from "@nestjs/common";
import { BurningService } from "./burning/burning.service";
import { BurningController } from "./burning/burning.controller";
import { BurningV1Service } from "./burning/burning-v1.service";
import { BurningV1Controller } from "./burning/burning-v1.controller";

@Module({
  controllers: [BurningController, BurningV1Controller],
  providers: [BurningService, BurningV1Service],
})
export class BurningModule {}
