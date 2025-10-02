/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Controller, Get, Req, Query } from "@nestjs/common";
import { HomeService } from "./home.service";
import { HomePageResponseDto } from "../dto/home.dto";
import { BusinessUnitService } from "src/modules/business_unit/business_unit/business_unit.service";

@Controller("home")
export class HomeController {
  constructor(
    private readonly homeService: HomeService,
    private readonly service: BusinessUnitService,
  ) {}

  /**
   * GET /home/:uuid?latitude=..&longitude=..
   * Returns home page data
   */
  @Get()
  async getHomePageData(
    @Req() req: Request,
    @Query("latitude") latitude: string,
    @Query("longitude") longitude: string,
    @Query("count") count: number,
    @Query("customer_id") customer_id?: string,
    @Query("language_code") language_code?: string,
  ): Promise<HomePageResponseDto> {
    let tenantUuId = req.headers["x-tenant-id"];
    let businessUnitUuId = req.headers["x-business-unit-id"];

    let isLoggedIn = false;
    let bu: any = undefined;
    if (tenantUuId && businessUnitUuId && customer_id) {
      bu = await this.service.getSingleBusinessUnit(businessUnitUuId);
      isLoggedIn = true;
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    tenantUuId = bu?.tenant_id;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    businessUnitUuId = bu?.id;
    return await this.homeService.getHomePageData(
      language_code,
      tenantUuId,
      businessUnitUuId,
      isLoggedIn,
      customer_id,
      latitude,
      longitude,
      count,
    );
  }

  @Get("/faq")
  async getFaq(@Query("language_code") language_code: string = "en") {
    return await this.homeService.getFaq(language_code);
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
