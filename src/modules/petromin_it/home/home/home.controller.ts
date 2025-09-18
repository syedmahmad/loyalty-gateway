import { Controller, Get, Param, Req } from "@nestjs/common";
import { HomeService } from "./home.service";
import { HomePageResponseDto } from "../dto/home.dto";

@Controller("home")
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  /**
   * GET /home
   * Returns home page data without requiring headers info
   */
  @Get(":uuid")
  async getHomePageData(
    @Req() req,
    @Param("uuid") uuid: string,
  ): Promise<HomePageResponseDto> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const tenantUuId = req.headers["x-tenant-id"];
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const businessUnitUuId = req.headers["x-business-unit-id"];

    let isLoggedIn = false;
    if (tenantUuId && businessUnitUuId && uuid) {
      isLoggedIn = true;
    }

    // Continue with the original service call
    return await this.homeService.getHomePageData(req, isLoggedIn, uuid);
  }

  @Get("workshops")
  async getStaticHomePageData() {
    // Return static home page data for non-logged-in users
    return await this.homeService.getWorkShops();
  }
}
