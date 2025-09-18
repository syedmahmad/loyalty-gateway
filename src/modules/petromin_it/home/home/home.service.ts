/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from "@nestjs/common";
import { HomePageResponseDto } from "../dto/home.dto";
import { BannerService } from "../../banner/banner/banner.service";
import { CustomerService } from "src/modules/petromin_it/customers/customer/customer.service";
import { CustomerProfileService } from "../../profile/profile/profile.service";
import { CouponsService } from "../../coupons/coupons/coupons.service";
import axios from "axios";

@Injectable()
export class HomeService {
  constructor(
    private readonly bannerService: BannerService,
    private readonly customerService: CustomerService,
    private readonly profileService: CustomerProfileService,
    private readonly couponsService: CouponsService,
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
    let headerItem: any = [];
    if (isLoggedIn) {
      try {
        const bannerResponse = await this.profileService.getProfile(uuid);

        headerItem = bannerResponse.result || [];

        totalPoints = headerItem?.custom_customer_loyalty_points || 0;
      } catch (error) {
        console.error("Error fetching cutomer:", error);
        // Continue with empty banner items if API call fails
      }
    }

    // Fetch banners data from the banner service
    let bannerItems: any[] = [];
    try {
      const bannerResponse = await this.bannerService.getBanners();

      bannerItems = bannerResponse.result || [];
    } catch (error) {
      console.error("Error fetching banners:", error);
      // Continue with empty banner items if API call fails
    }

    let couponsResponse: any[] = [];
    if (isLoggedIn) {
      try {
        const coupons = await this.couponsService.getCustomerCoupons(
          uuid,
          req["tenant_id"],
          req["BU_id"],
        );

        couponsResponse = coupons.result || [];
      } catch (error) {
        console.error("Error fetching cutomer:", error);
      }
    }

    // Fetch workshops from external API
    let workshopItems: any[] = [];
    try {
      const response = await axios.get(
        "https://dragonapidev.petromin.digital/api/v1/garage/nearest",
        {
          params: {
            latitude: 12.9716,
            longitude: 77.5946,
            nearestCount: 5,
          },
          headers: {
            Authorization: `Bearer ${process.env.DRAGON_API_TOKEN}`,
          },
        },
      );

      workshopItems = response.data?.garages || [];
    } catch (error) {
      console.error(
        "Error fetching workshops:",
        error?.response?.data || error,
      );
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
          items: couponsResponse,
        },
        {
          id: "workshops",
          items: workshopItems,
        },
      ],
    };
  }

  async getWorkShops() {
    let workshopItems: any[] = [];
    try {
      const response = await axios.get(
        "https://dragonapidev.petromin.digital/api/v1/garage/nearest",
        {
          params: {
            latitude: 12.9716,
            longitude: 77.5946,
            nearestCount: 5,
          },
          headers: {
            Authorization: `Bearer ${process.env.DRAGON_API_TOKEN}`,
          },
        },
      );

      workshopItems = response.data?.garages || [];
    } catch (error) {
      console.error(
        "Error fetching workshops:",
        error?.response?.data || error,
      );
    }

    return {
      success: true,
      message: "This is the requested profile workshop information",
      result: workshopItems,
      errors: [],
    };
  }
}
