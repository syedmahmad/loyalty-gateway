import { Module } from "@nestjs/common";
import { CustomerController } from "./customer/customer.controller";
import { CustomerService } from "./customer/customer.service";
import { TiersService } from "../petromin_it/tiers/tiers/tiers.service";

@Module({
  controllers: [CustomerController],
  providers: [CustomerService, TiersService],
})
export class CustomersModule {}
