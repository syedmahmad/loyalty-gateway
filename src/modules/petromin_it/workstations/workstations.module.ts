import { Module } from "@nestjs/common";
import { WorkstationsController } from "./workstations/workstations.controller";
import { WorkstationsService } from "./workstations/workstations.service";
import { WorkstationsGmbController } from "./workstations/workstations-gmb.controller";
import { WorkstationsGmbService } from "./workstations/workstations-gmb.service";

@Module({
  controllers: [WorkstationsController, WorkstationsGmbController],
  providers: [WorkstationsService, WorkstationsGmbService],
})
export class WorkstationsModule {}
