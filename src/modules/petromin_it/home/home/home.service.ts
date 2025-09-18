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
   */
  async getHomePageData(
    req: any,
    isLoggedIn: boolean,
    uuid: string,
    latitude: string,
    longitude: string,
  ): Promise<HomePageResponseDto> {
    console.log(isLoggedIn, uuid);

    let totalPoints = 0;
    let headerItem: any = [];

    if (isLoggedIn) {
      try {
        const bannerResponse = await this.profileService.getProfile(uuid);
        headerItem = bannerResponse.result || [];
        totalPoints = headerItem?.custom_customer_loyalty_points || 0;
      } catch (error) {
        console.error("Error fetching customer profile:", error);
      }
    }

    // Fetch banners
    let bannerItems: any[] = [];
    try {
      const bannerResponse = await this.bannerService.getBanners();
      bannerItems = bannerResponse.result || [];
    } catch (error) {
      console.error("Error fetching banners:", error);
    }

    // Fetch coupons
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
        console.error("Error fetching coupons:", error);
      }
    }

    // Fetch workshops with dynamic lat/lng
    let workshopItems: any[] = [];
    try {
      const response = await axios.get(
        "https://dragonapidev.petromin.digital/api/v1/garage/nearest",
        {
          params: {
            latitude,
            longitude,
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

  /**
   * Get workshops only (static call)
   */
  async getWorkShops(latitude: string, longitude: string) {
    let workshopItems: any[] = [];
    try {
      const response = await axios.get(
        "https://dragonapidev.petromin.digital/api/v1/garage/nearest",
        {
          params: {
            latitude,
            longitude,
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
