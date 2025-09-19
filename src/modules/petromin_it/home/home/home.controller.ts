/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Controller, Get, Req, Query } from "@nestjs/common";
import { HomeService } from "./home.service";
import { HomePageResponseDto } from "../dto/home.dto";

@Controller("home")
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  /**
   * GET /home/:uuid?latitude=..&longitude=..
   * Returns home page data
   */
  @Get()
  async getHomePageData(
    @Req() req,
    @Query("latitude") latitude: string,
    @Query("longitude") longitude: string,
    @Query("count") count: number,
    @Query("customer_id") customer_id?: string,
  ): Promise<HomePageResponseDto> {
    const tenantUuId = req.headers["x-tenant-id"];
    const businessUnitUuId = req.headers["x-business-unit-id"];

    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    console.log(
      "///////////////////",
      tenantUuId,
      businessUnitUuId,
      tenantId,
      BUId,
      req["tenant_id"],
      req["BU_id"],
    );
    let isLoggedIn = false;
    if (tenantUuId && businessUnitUuId && customer_id) {
      isLoggedIn = true;
    }

    return await this.homeService.getHomePageData(
      req,
      isLoggedIn,
      customer_id,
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
