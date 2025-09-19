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
    customer_id: string,
    latitude: string,
    longitude: string,
    count: number = 5,
  ): Promise<HomePageResponseDto> {
    let customerData: any = {};

    if (isLoggedIn) {
      try {
        customerData = await this.profileService.getProfile(customer_id);
        customerData = customerData?.result || {};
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

    // Fetch workshops with dynamic lat/lng
    let workshopItems: any[] = [];
    try {
      const response = await axios.get(process.env.DRAGON_WORKSHOPS_URL, {
        params: {
          latitude,
          longitude,
          nearestCount: count,
        },
        headers: {
          Authorization: `Bearer ${process.env.DRAGON_API_TOKEN}`,
        },
      });
      workshopItems = response.data?.garages || [];
    } catch (error) {
      console.error(
        "Error fetching workshops:",
        error?.response?.data || error,
      );
    }
    console.log("////////////////", workshopItems);

    console.log("/////////////", customer_id, req["tenant_id"], req["BU_id"]);

    // Fetch coupons
    let couponsResponse: any[] = [];
    if (isLoggedIn) {
      try {
        const coupons = await this.couponsService.getCustomerCoupons(
          customer_id,
          req["tenant_id"],
          req["BU_id"],
        );
        couponsResponse = coupons.result || [];
        console.log("/////////////", couponsResponse);
      } catch (error) {
        console.error("Error fetching coupons:", error);
      }
    }

    return {
      sections: [
        {
          id: "header",
          customer: customerData,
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
  async getWorkShops(latitude: string, longitude: string, count: number = 5) {
    let workshopItems: any[] = [];
    try {
      const response = await axios.get(process.env.DRAGON_WORKSHOPS_URL, {
        params: {
          latitude,
          longitude,
          nearestCount: count,
        },
        headers: {
          Authorization: `Bearer ${process.env.DRAGON_API_TOKEN}`,
        },
      });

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
