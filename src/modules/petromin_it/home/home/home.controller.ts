/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Controller, Get, Param, Req, Query } from "@nestjs/common";
import { HomeService } from "./home.service";
import { HomePageResponseDto } from "../dto/home.dto";

@Controller("home")
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  /**
   * GET /home/:uuid?latitude=..&longitude=..
   * Returns home page data
   */
  @Get(":uuid")
  async getHomePageData(
    @Req() req,
    @Param("uuid") uuid: string,
    @Query("latitude") latitude: string,
    @Query("longitude") longitude: string,
    @Query("count") count: number,
  ): Promise<HomePageResponseDto> {
    const tenantUuId = req.headers["x-tenant-id"];
    const businessUnitUuId = req.headers["x-business-unit-id"];

    let isLoggedIn = false;
    if (tenantUuId && businessUnitUuId && uuid) {
      isLoggedIn = true;
    }

    return await this.homeService.getHomePageData(
      req,
      isLoggedIn,
      uuid,
      latitude,
      longitude,
      count,
    );
  }

  /**
   * GET /home/workshops?latitude=..&longitude=..
   * Returns workshops only
   */
  @Get("workshops")
  async getWorkshops(
    @Query("latitude") latitude: string,
    @Query("longitude") longitude: string,
    @Query("count") count: number,
  ) {
    return await this.homeService.getWorkShops(latitude, longitude, count);
  }
}
