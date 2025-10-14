/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { BadGatewayException, Injectable } from "@nestjs/common";
import { HomePageResponseDto } from "../dto/home.dto";
import { BannerService } from "../../banner/banner/banner.service";
import { CustomerProfileService } from "../../profile/profile/profile.service";
import { CouponsService } from "../../coupons/coupons/coupons.service";
import axios from "axios";
import { NotificationService } from "../../notifications/notifications/notification.service";
import { VehiclesService } from "../../vehicles/vehicles/vehicles.service";
import { PreferencesService } from "../../preferences/preferences/preferences.service";
import { WorkstationsService } from "src/modules/petromin_it/workstations/workstations/workstations.service";

@Injectable()
export class HomeService {
  constructor(
    private readonly bannerService: BannerService,
    private readonly profileService: CustomerProfileService,
    private readonly couponsService: CouponsService,
    private readonly notificationService: NotificationService,
    private readonly vehicleService: VehiclesService,
    private readonly preferencesService: PreferencesService,
    private readonly workstationsService: WorkstationsService,
  ) {}

  /**
   * Get home page data
   */
  async getHomePageData(
    language_code: string = "en",
    tenantUuId,
    businessUnitUuId,
    isLoggedIn: boolean,
    customer_id: string,
    latitude: string,
    longitude: string,
    limit: number = 20,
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

    // ✅ Fetch preferences
    let preferences: any = {
      preferred_lang: language_code,
    };
    if (isLoggedIn) {
      try {
        preferences =
          await this.preferencesService.getByCustomerUuid(customer_id);
      } catch (error) {
        console.error("Error fetching preferences:", error);
      }
    } else {
      preferences = {
        preferred_lang: language_code,
      };
    }

    // Fetch banners
    let bannerItems: any[] = [];
    try {
      const bannerResponse = await this.bannerService.getBanners("en");
      bannerItems = bannerResponse.result || [];
    } catch (error) {
      console.error("Error fetching banners:", error);
    }

    // Fetch workshops
    let workshopItems: any[] = [];
    try {
      const response = await this.workstationsService.getWorkstations(
        limit,
        parseFloat(latitude),
        parseFloat(longitude),
        language_code,
      );
      workshopItems = response?.result || [];
    } catch (error) {
      console.error(
        "Error fetching workshops:",
        error?.response?.data || error,
      );
    }

    // Fetch coupons
    let couponsResponse: any[] = [];
    if (isLoggedIn) {
      try {
        const coupons = await this.couponsService.getCustomerCoupons(
          customer_id,
          tenantUuId,
          businessUnitUuId,
        );
        couponsResponse = coupons.result || [];
      } catch (error) {
        console.error("Error fetching coupons:", error);
      }
    }

    // ✅ Fetch notifications
    let notificationCount = 0;
    if (isLoggedIn) {
      try {
        const notificationsRes =
          await this.notificationService.getUserNotifications(
            customer_id,
            1, // default page
            10, // default offset
            "en", // default language_code
          );
        notificationCount = notificationsRes?.data?.unread_count || 0;
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    }

    // Fetch Vehicles Data
    let vehiclesItems: any[] = [];
    if (isLoggedIn) {
      try {
        const vehicleRes = await this.vehicleService.getCustomerVehicle(
          customer_id,
          tenantUuId,
          businessUnitUuId,
        );
        vehiclesItems = vehicleRes?.result?.vehicles || [];
      } catch (error) {
        console.error("Error fetching vehicles:", error);
      }
    }

    return {
      sections: [
        {
          id: "header",
          customer: customerData,
          preferences: {
            preferred_lang: preferences?.preferred_lang || language_code,
          },
          notifications: {
            count: notificationCount,
          },
        },
        {
          id: "banner",
          items: bannerItems,
        },
        {
          id: "vehicle_info",
          items: vehiclesItems.map((v: any) => ({
            image: v.image,
            year: v.year,
            make: v.make,
            model: v.model,
          })),
        },
        {
          id: "protect_car",
          items: [],
        },
        {
          id: "coupons",
          items: couponsResponse.length ? couponsResponse : {},
        },
        {
          id: "workshops",
          items:
            workshopItems?.map((item) => {
              return {
                latitude: item.latitude,
                longitude: item.longitude,
              };
            }) || [],
        },
        {
          id: "offers",
          items: [],
        },
      ],
    };
  }

  async getFaq(language_code: string = "en") {
    // ✅ Fetch FAQ Section
    let faqItems: any[] = [];
    try {
      const faqRes = await axios.get(
        `https://cmsapidev.gogomotor.com/api/v1/faq?langcode=${language_code}`,
      );

      faqItems = faqRes.data?.data || [];
    } catch (error) {
      console.error("Error fetching FAQ:", error);
      throw new BadGatewayException(
        "Something went wrong the faq api gave error",
      );
    }

    return faqItems;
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
          "x-auth-key": process.env.DRAGON_WORKSHOPS_AUTH_KEY,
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
