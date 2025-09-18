import { Injectable } from "@nestjs/common";
import { HomePageResponseDto } from "../dto/home.dto";
import { BannerService } from "../../banner/banner/banner.service";

@Injectable()
export class HomeService {
  constructor(private readonly bannerService: BannerService) {}

  /**
   * Get home page data
   * This method returns static home page data as per the requirements
   * It works without headers info and returns the specified object structure
   */
  async getHomePageData(isLoggedIn: boolean): Promise<HomePageResponseDto> {
    // Return the static home page data as specified in the requirements

    console.log(isLoggedIn);

    // Fetch banners data from the banner service
    let bannerItems: any[] = [];
    try {
      const bannerResponse = await this.bannerService.getBanners();
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      bannerItems = bannerResponse.result || [];
    } catch (error) {
      console.error("Error fetching banners:", error);
      // Continue with empty banner items if API call fails
    }

    return {
      sections: [
        {
          id: "header",
          points: "",
          notifications: [],
        },
        {
          id: "banner",
          items: bannerItems,
        },
        {
          id: "vehicle_info",
          items: [],
        },
        {
          id: "protect_car",
          items: [],
        },
        {
          id: "coupons",
          items: [],
        },
        {
          id: "workshops",
          items: [],
        },
      ],
    };
  }
}
