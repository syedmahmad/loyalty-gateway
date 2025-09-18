import { Module } from "@nestjs/common";
import { HomeController } from "./home/home.controller";
import { HomeService } from "./home/home.service";
import { BannerService } from "../banner/banner/banner.service";
import { CustomerService } from "src/modules/petromin_it/customers/customer/customer.service";
import { TiersService } from "src/modules/petromin_it/tiers/tiers/tiers.service";
import { CustomerProfileService } from "../profile/profile/profile.service";
import { CouponsModule } from "../coupons/coupons.module";

@Module({
  imports: [CouponsModule],
  controllers: [HomeController],
  providers: [
    HomeService,
    BannerService,
    CustomerService,
    TiersService,
    CustomerProfileService,
  ],
  exports: [HomeService],
})
export class HomeModule {}
