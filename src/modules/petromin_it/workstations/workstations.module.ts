import { Module } from "@nestjs/common";
import { WorkstationsController } from "./workstations/workstations.controller";
import { WorkstationsService } from "./workstations/workstations.service";

@Module({
  controllers: [WorkstationsController],
  providers: [WorkstationsService],
})
export class WorkstationsModule {}
