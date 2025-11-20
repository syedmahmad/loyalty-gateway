import { Module } from "@nestjs/common";
import { LeadController } from "./workstations/lead.controller";
import { LeadService } from "./workstations/lead.service";

@Module({
  controllers: [LeadController],
  providers: [LeadService],
})
export class LeadModule {}
