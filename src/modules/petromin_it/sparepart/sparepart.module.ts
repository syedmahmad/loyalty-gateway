import { Module } from "@nestjs/common";
import { SparepartController } from "./sparepart/sparepart.controller";
import { SparepartService } from "./sparepart/sparepart.service";

@Module({
  controllers: [SparepartController],
  providers: [SparepartService],
})
export class SparepartModule {}
