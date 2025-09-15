import { Controller, Get, Query } from "@nestjs/common";
import { BannerService } from "./banner.service";

@Controller("banner")
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  // GET /banner?filter=Dragon&page=Homepage
  @Get("")
  async getBanners() {
    return this.bannerService.getBanners();
  }
}
