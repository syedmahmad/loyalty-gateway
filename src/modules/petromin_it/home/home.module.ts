import { Module } from "@nestjs/common";
import { HomeController } from "./home/home.controller";
import { HomeService } from "./home/home.service";
import { BannerService } from "../banner/banner/banner.service";

@Module({
  controllers: [HomeController],
  providers: [HomeService, BannerService],
  exports: [HomeService],
})
export class HomeModule {}
