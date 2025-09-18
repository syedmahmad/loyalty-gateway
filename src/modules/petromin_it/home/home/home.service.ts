import { Injectable } from "@nestjs/common";
import { HomePageResponseDto } from "../dto/home.dto";
import { BannerService } from "../../banner/banner/banner.service";
import { CustomerService } from "src/modules/petromin_it/customers/customer/customer.service";

@Injectable()
export class HomeService {
  constructor(
    private readonly bannerService: BannerService,
    private readonly customerService: CustomerService,
  ) {}

  /**
   * Get home page data
   * This method returns static home page data as per the requirements
   * It works without headers info and returns the specified object structure
   */
  async getHomePageData(
    req: any,
    isLoggedIn: boolean,
    uuid: string,
  ): Promise<HomePageResponseDto> {
    // Return the static home page data as specified in the requirements

    console.log(isLoggedIn, uuid);

    let totalPoints = 0;
    // Fetch customer data for the header
    let headerItem: any[] = [];
    if (isLoggedIn) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const bannerResponse = await this.customerService.customerInfo(req, {
          custom_customer_unique_id: uuid,
          customer_phone_number: "", // Pass empty string or actual phone if available
        });
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        headerItem = bannerResponse.result || [];
        totalPoints = headerItem?.result?.custom_customer_loyalty_points || 0;
      } catch (error) {
        console.error("Error fetching cutomer:", error);
        // Continue with empty banner items if API call fails
      }
    }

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
          points: totalPoints,
          notifications: headerItem,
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
