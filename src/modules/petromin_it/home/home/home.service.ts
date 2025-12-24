/* eslint-disable prettier/prettier */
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
    private readonly workstationsService: WorkstationsService
  ) {}

  /**
   * Get home page data - Optimized with parallel service calls
   */
  async getHomePageData(
    language_code: string = "en",
    tenantUuId,
    businessUnitUuId,
    isLoggedIn: boolean,
    customer_id: string,
    latitude: string,
    longitude: string,
    limit: number = 20
  ): Promise<HomePageResponseDto> {
    // Initialize default values
    let customerData: any = {};
    let preferences: any = { preferred_lang: language_code };
    let bannerItems: any[] = [];
    const workshopItems: any[] = [];
    let couponsResponse: any[] = [];
    let notificationCount = 0;
    // let vehiclesItems: any[] = [];

    // For measuring time per API
    const apiLabels: string[] = [];
    const apiTimers: number[] = [];

    // Create array of promises for parallel execution
    const promises: Promise<any>[] = [];

    // Helper to wrap a promise and measure execution time
    const timed = <T>(label: string, promiseFn: () => Promise<T>): Promise<T> => {
      const idx = apiLabels.length;
      apiLabels.push(label);
      apiTimers.push(Date.now());
      return promiseFn().finally(() => {
        const end = Date.now();
        const elapsed = end - apiTimers[idx];
        console.log(`[HomeService] API "${label}" took ${elapsed}ms`);
      });
    };

    // Always fetch banners and workshops (non-dependent on login status)
    promises.push(
      timed(
        "getBanners",
        () =>
          this.bannerService.getBanners("Dragon", "Homepage", language_code).catch((error) => {
            console.error("Error fetching banners:", error);
            return { result: [] };
          })
      )
    );

    // promises.push(
    //   timed(
    //     "getWorkstations",
    //     () =>
    //       this.workstationsService
    //         .getWorkstations({
    //           limit,
    //           latitude: parseFloat(latitude),
    //           longitude: parseFloat(longitude),
    //           langCode: language_code,
    //         })
    //         .catch((error) => {
    //           console.error(
    //             "Error fetching workshops:",
    //             error?.response?.data || error
    //           );
    //           return { result: [] };
    //         })
    //   )
    // );

    // If logged in, add user-specific service calls
    if (isLoggedIn) {
      promises.push(
        timed(
          "getProfile",
          () =>
            this.profileService.getProfile(customer_id).catch((error) => {
              console.error("Error fetching customer profile:", error);
              return { result: {} };
            })
        )
      );

      promises.push(
        timed(
          "getPreferences",
          () =>
            this.preferencesService
              .getByCustomerUuid(customer_id)
              .catch((error) => {
                console.error("Error fetching preferences:", error);
                return { preferred_lang: language_code };
              })
        )
      );

      promises.push(
        timed(
          "getCustomerCoupons",
          () =>
            this.couponsService
              .getCustomerCoupons(
                customer_id,
                tenantUuId,
                businessUnitUuId,
                language_code
              )
              .catch((error) => {
                console.error("Error fetching coupons:", error);
                return { result: [] };
              })
        )
      );

      promises.push(
        timed(
          "getUserNotifications",
          () =>
            this.notificationService
              .getUserNotifications(
                customer_id,
                1, // default page
                10, // default offset
                "en" // default language_code
              )
              .catch((error) => {
                console.error("Error fetching notifications:", error);
                return { data: { unread_count: 0 } };
              })
        )
      );

      // promises.push(
      //   timed(
      //     "getCustomerVehicle",
      //     () =>
      //       this.vehicleService
      //         .getCustomerVehicle(customer_id, tenantUuId, businessUnitUuId)
      //         .catch((error) => {
      //           console.error("Error fetching vehicles:", error);
      //           return { result: { vehicles: [] } };
      //         })
      //   )
      // );
    }

    // Execute all promises in parallel
    const results = await Promise.allSettled(promises);

    // Process results based on login status
    if (isLoggedIn) {
      // Results for logged-in users: [banners, workshops, profile, preferences, coupons, notifications, vehicles]
      const [
        bannerResult,
        // workshopResult,
        profileResult,
        preferencesResult,
        couponsResult,
        notificationsResult,
        // vehiclesResult,
      ] = results;

      // Process banner results
      if (bannerResult.status === "fulfilled") {
        bannerItems = bannerResult.value?.result || [];
      }

      // Process workshop results
      // if (workshopResult.status === "fulfilled") {
      //   workshopItems = workshopResult.value?.result || [];
      // }

      // Process profile results
      if (profileResult.status === "fulfilled") {
        customerData = profileResult.value?.result || {};
      }

      // Process preferences results
      if (preferencesResult.status === "fulfilled") {
        preferences = preferencesResult.value || {
          preferred_lang: language_code,
        };
      }

      // Process coupons results
      if (couponsResult.status === "fulfilled") {
        couponsResponse = couponsResult.value?.result || [];
      }

      // Process notifications results
      if (notificationsResult.status === "fulfilled") {
        notificationCount = notificationsResult.value?.data?.unread_count || 0;
      }

      // Process vehicles results
      // if (vehiclesResult.status === "fulfilled") {
      //   vehiclesItems = vehiclesResult.value?.result?.vehicles || [];
      // }
    } else {
      // Results for non-logged-in users: [banners, workshops]
      // const [bannerResult, workshopResult] = results;
      const [bannerResult] = results;

      // Process banner results
      if (bannerResult.status === "fulfilled") {
        bannerItems = bannerResult.value?.result || [];
      }

      // Process workshop results
      // if (workshopResult.status === "fulfilled") {
      //   workshopItems = workshopResult.value?.result || [];
      // }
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
          items: []
          // items: vehiclesItems.map((v: any) => ({
          //   image: v.image,
          //   year: v.year,
          //   make: v.make,
          //   model: v.model,
          // })),
        },
        {
          id: "services",
          items: [],
        },
        {
          id: "protect_car",
          items: [],
        },
        {
          id: "most_booked_services",
          items: [],
        },
        {
          id: "coupons",
          items: couponsResponse,
        },
        {
          id: "workshops",
          items: [],
            // workshopItems?.map((item) => {
            //   return {
            //     latitude: item.latitude,
            //     longitude: item.longitude,
            //   };
            // }) || [],
        },
        {
          id: "offers",
          items: [],
        },
        {
          id: "google_reviews",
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
        `https://cmsapidev.gogomotor.com/api/v1/faq?langcode=${language_code}`
      );

      faqItems = faqRes.data?.data || [];
    } catch (error) {
      console.error("Error fetching FAQ:", error);
      throw new BadGatewayException(
        "Something went wrong the faq api gave error"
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
        error?.response?.data || error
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
