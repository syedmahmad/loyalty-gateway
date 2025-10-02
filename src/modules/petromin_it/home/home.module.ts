import { Module } from "@nestjs/common";
import { HomeController } from "./home/home.controller";
import { HomeService } from "./home/home.service";
import { BannerService } from "../banner/banner/banner.service";
import { CustomerService } from "src/modules/petromin_it/customers/customer/customer.service";
import { TiersService } from "src/modules/petromin_it/tiers/tiers/tiers.service";
import { CustomerProfileService } from "../profile/profile/profile.service";
import { CouponsModule } from "../coupons/coupons.module";
import { BusinessUnitService } from "src/modules/business_unit/business_unit/business_unit.service";
import { NotificationService } from "../notifications/notifications/notification.service";
import { VehiclesService } from "../vehicles/vehicles/vehicles.service";
import { PreferencesService } from "../preferences/preferences/preferences.service";

@Module({
  imports: [CouponsModule],
  controllers: [HomeController],
  providers: [
    HomeService,
    BannerService,
    CustomerService,
    TiersService,
    CustomerProfileService,
    BusinessUnitService,
    NotificationService,
    VehiclesService,
    PreferencesService,
  ],
  exports: [HomeService],
})
export class HomeModule {}
