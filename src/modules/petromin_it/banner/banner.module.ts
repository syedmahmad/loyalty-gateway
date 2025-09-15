import { Module } from "@nestjs/common";
import { BannerController } from "./banner/banner.controller";
import { BannerService } from "./banner/banner.service";

@Module({
  controllers: [BannerController],
  providers: [BannerService],
})
export class BannerModule {}
