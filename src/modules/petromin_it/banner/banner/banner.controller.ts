import { Controller, Get, Param, Query, UseInterceptors } from "@nestjs/common";
import { BannerService } from "./banner.service";
import { RedisCacheInterceptor } from "src/interceptors/redis-cache.interceptor";
import { CacheTTL } from "@nestjs/cache-manager";

@Controller("banner")
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  // GET /banner?filter=Dragon&page=Homepage
  @Get("/:language_code")
  // mili seconds
  @CacheTTL(43200000)
  @UseInterceptors(RedisCacheInterceptor)
  async getBanners(
    @Query("filter") filter: string,
    @Query("page") page: string,
    @Param("language_code") languageCode: string,
  ) {
    return this.bannerService.getBanners(filter, page, languageCode);
  }
}
