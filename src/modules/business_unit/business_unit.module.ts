import { Module } from '@nestjs/common';
import { BusinessUnitService } from './business_unit/business_unit.service';
import { BusinessUnitController } from './business_unit/business_unit.controller';

@Module({
  providers: [BusinessUnitService],
  controllers: [BusinessUnitController],
})
export class BusinessUnitModule {}
