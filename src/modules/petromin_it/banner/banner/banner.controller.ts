import { Controller, Get, Param } from "@nestjs/common";
import { BannerService } from "./banner.service";

@Controller("banner")
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  // GET /banner?filter=Dragon&page=Homepage
  @Get("")
  async getBanners(@Param("language_code") languageCode: string) {
    return this.bannerService.getBanners(languageCode);
  }
}
