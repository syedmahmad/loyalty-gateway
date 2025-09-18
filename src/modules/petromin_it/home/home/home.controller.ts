import { Controller, Get, Req } from "@nestjs/common";
import { HomeService } from "./home.service";
import { HomePageResponseDto } from "../dto/home.dto";

@Controller("home")
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  /**
   * GET /home
   * Returns home page data without requiring headers info
   */
  @Get()
  async getHomePageData(@Req() req): Promise<HomePageResponseDto> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const tenantUuId = req.headers["x-tenant-id"];
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const businessUnitUuId = req.headers["x-business-unit-id"];

    let isLoggedIn = false;
    if (tenantUuId && businessUnitUuId) {
      isLoggedIn = true;
    }

    // Continue with the original service call
    return await this.homeService.getHomePageData(isLoggedIn);
  }
}
