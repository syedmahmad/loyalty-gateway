import { Controller, Get, Param, Query } from "@nestjs/common";
import { BannerService } from "./banner.service";

@Controller("banner")
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  // GET /banner?filter=Dragon&page=Homepage
  @Get("/:language_code")
  async getBanners(
    @Query("filter") filter: string,
    @Query("page") page: string,
    @Param("language_code") languageCode: string,
  ) {
    return this.bannerService.getBanners(filter, page, languageCode);
  }
}
