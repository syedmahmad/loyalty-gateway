/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from "@nestjs/common";
import axios, { AxiosError } from "axios";
import {
  GetAllServicesDto,
  GetWorkstationServicesDto,
  GetWorkstationServicesV1Dto,
} from "../dto/workstation.dto";
import { PLACEHOLDERIMAGE } from "src/config/constants";

@Injectable()
export class WorkstationsService {
  // Field resolvers for address format
  private readonly FIELD_RESOLVERS: Record<
    string,
    (ws: any) => string | undefined
  > = {
    "%A": (ws) => ws.address?.addressLine,
    "%B": (ws) => ws.address?.buildingNumber,
    "%C": (ws) => ws.address?.city?.name,
    "%D": (ws) => ws.address?.district,
    "%N": (ws) => ws.address?.neighborhood,
    "%S": (ws) => ws.address?.state?.name,
    "%Z": (ws) => ws.address?.zipCode,
  };

  // private readonly DAY_ORDER = [
  //   "SUNDAY",
  //   "MONDAY",
  //   "TUESDAY",
  //   "WEDNESDAY",
  //   "THURSDAY",
  //   "FRIDAY",
  //   "SATURDAY",
  // ];

  // private readonly DAY_SHORT: Record<string, string> = {
  //   SUNDAY: "Sun",
  //   MONDAY: "Mon",
  //   TUESDAY: "Tue",
  //   WEDNESDAY: "Wed",
  //   THURSDAY: "Thu",
  //   FRIDAY: "Fri",
  //   SATURDAY: "Sat",
  // };

  // Convert 24h to 12h AM/PM format
  // private formatTime(time: string): string {
  //   if (!time) return "";
  //   const [hourStr, minute] = time.split(":");
  //   let hour = parseInt(hourStr, 10);
  //   const ampm = hour >= 12 ? "PM" : "AM";
  //   hour = hour % 12 || 12;
  //   return `${hour}:${minute} ${ampm}`;
  // }

  // Main formatter
  // private formatWorkingHours(workingHours: any[]): string | null {
  //   if (!Array.isArray(workingHours) || workingHours.length === 0) return null;

  //   // Sort by day order
  //   const sorted = [...workingHours].sort(
  //     (a, b) => this.DAY_ORDER.indexOf(a.day) - this.DAY_ORDER.indexOf(b.day),
  //   );

  //   // Filter open days
  //   const openDays = sorted.filter(
  //     (d) => d.isOpen && d.startTime && d.closingTime,
  //   );
  //   if (openDays.length === 0) return null;

  //   // Group consecutive days with same hours
  //   const groups: {
  //     startDay: string;
  //     endDay: string;
  //     startTime: string;
  //     closingTime: string;
  //   }[] = [];
  //   let groupStart = openDays[0];
  //   let prev = openDays[0];

  //   for (let i = 1; i < openDays.length; i++) {
  //     const curr = openDays[i];
  //     const isSameHours =
  //       curr.startTime === prev.startTime &&
  //       curr.closingTime === prev.closingTime;
  //     const isConsecutive =
  //       this.DAY_ORDER.indexOf(curr.day) ===
  //       this.DAY_ORDER.indexOf(prev.day) + 1;

  //     if (!isSameHours || !isConsecutive) {
  //       groups.push({
  //         startDay: groupStart.day,
  //         endDay: prev.day,
  //         startTime: groupStart.startTime,
  //         closingTime: groupStart.closingTime,
  //       });
  //       groupStart = curr;
  //     }
  //     prev = curr;
  //   }

  //   // Push last group
  //   groups.push({
  //     startDay: groupStart.day,
  //     endDay: prev.day,
  //     startTime: groupStart.startTime,
  //     closingTime: groupStart.closingTime,
  //   });

  //   // Build string
  //   const formatted = groups
  //     .map((g) => {
  //       const dayPart =
  //         g.startDay === g.endDay
  //           ? this.DAY_SHORT[g.startDay]
  //           : `${this.DAY_SHORT[g.startDay]} - ${this.DAY_SHORT[g.endDay]}`;
  //       return `${dayPart} : ${this.formatTime(g.startTime)} - ${this.formatTime(
  //         g.closingTime,
  //       )}`;
  //     })
  //     .join(", ");

  //   return formatted;
  // }

  private formatAddress(ws: any, format = "%B %A%n%D%n%C %Z%n%S"): string {
    return format
      .replace(/%[A-Z]/g, (token) => this.FIELD_RESOLVERS[token]?.(ws) || "")
      .replace(/%n/g, "\n")
      .replace(/\s+/g, " ")
      .trim();
  }

  async getWorkstations(filters: GetWorkstationServicesDto) {
    const apiUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/workstation/list`;
    const authKey = process.env.DRAGON_AUTH_KEY;

    try {
      const response = await axios.post(apiUrl, filters, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const workstations = data.workstations || [];
      const filteredData = workstations.map((ws) => {
        const categories =
          ws.categories?.map((cat) => ({
            name: cat?.locale?.name || null,
            subCategories:
              cat?.subCategories?.map((sub) => ({
                name: sub?.locale?.name || null,
              })) || [],
          })) || [];
        // Use formatted address generator
        const address = this.formatAddress(ws);

        const operatingHours = Array.isArray(ws.workingHours)
          ? // eslint-disable-next-line @typescript-eslint/no-unused-vars
            ws.workingHours.map(({ id, ...rest }) => rest)
          : [];

        // const services = ws.services.map((service) => {
        //   return {
        //     id: service?.id || null,
        //     name: service?.locale?.name || null,
        //   };
        // });

        const phone = ws.phoneCode
          ? `${ws?.phoneCode}${ws?.phoneNumber}`
          : ws?.phoneNumber;
        return {
          name: ws.locale?.name || null,
          description: ws.locale?.description || null,
          latitude: ws.address?.latitude || null,
          longitude: ws.address?.longitude || null,
          city: ws.address?.city?.name || "",
          address: address || null,
          logoImage: process.env.WORKSTATION_LOGO_URL || null,
          operatingHours: operatingHours || [],
          distance: `${ws.distance ? ws.distance : 0} km`,
          phoneNumber: phone,
          rating: ws?.gmbSummary?.rating || "",
          reviewCount: ws?.gmbSummary?.reviewCount || 0,
          categories,
          // services,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
        total: data?.total,
        page: data?.page,
        limit: data?.limit,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching Workstations:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching Workstations",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching workstations",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getWorkstationsV1(filters: GetWorkstationServicesV1Dto) {
    const apiUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/workstation/get-all`;
    const authKey = process.env.DRAGON_AUTH_KEY;

    try {
      const response = await axios.post(apiUrl, filters, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const workstations = data.workstations || [];
      const filteredData = workstations.map((ws) => {
        // const categories =
        //   ws.categories?.map((cat) => ({
        //     name: cat?.locale?.name || null,
        //     subCategories:
        //       cat?.subCategories?.map((sub) => ({
        //         name: sub?.locale?.name || null,
        //       })) || [],
        //   })) || [];
        // Use formatted address generator
        const address = this.formatAddress(ws);

        const operatingHours = Array.isArray(ws.workingHours)
          ? // eslint-disable-next-line @typescript-eslint/no-unused-vars
            ws.workingHours.map(({ id, ...rest }) => rest)
          : [];

        // const services = ws.services.map((service) => {
        //   return {
        //     id: service?.id || null,
        //     name: service?.locale?.name || null,
        //   };
        // });

        const phone = ws.phoneCode
          ? `${ws?.phoneCode}${ws?.phoneNumber}`
          : ws?.phoneNumber;
        return {
          name: ws.locale?.name || null,
          description: ws.locale?.description || null,
          latitude: ws.address?.latitude || null,
          longitude: ws.address?.longitude || null,
          city: ws.address?.city?.name || "",
          address: address || null,
          logoImage: process.env.WORKSTATION_LOGO_URL || null,
          operatingHours: operatingHours || [],
          distance: `${ws.distance ? ws.distance : 0} km`,
          phoneNumber: phone,
          rating: ws?.gmbSummary?.rating || "",
          reviewCount: ws?.gmbSummary?.reviewCount || 0,
          // categories,
          // services,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
        total: data?.total,
        page: data?.page,
        limit: data?.limit,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching Workstations:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching Workstations",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching workstations",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getWorkstationsV2(filters: GetWorkstationServicesV1Dto) {
    const apiUrl = `${process.env.DRAGON_WORKSHOPS_URL_V2}/fe/workstation/get-all`;
    const authKey = process.env.DRAGON_AUTH_KEY;

    try {
      const response = await axios.post(apiUrl, filters, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const workstations = data.workstations || [];
      const filteredData = workstations.map((ws) => {
        // const categories =
        //   ws.categories?.map((cat) => ({
        //     name: cat?.locale?.name || null,
        //     subCategories:
        //       cat?.subCategories?.map((sub) => ({
        //         name: sub?.locale?.name || null,
        //       })) || [],
        //   })) || [];
        // Use formatted address generator
        const address = this.formatAddress(ws);

        const operatingHours = Array.isArray(ws.workingHours)
          ? // eslint-disable-next-line @typescript-eslint/no-unused-vars
            ws.workingHours.map(({ id, ...rest }) => rest)
          : [];

        // const services = ws.services.map((service) => {
        //   return {
        //     id: service?.id || null,
        //     name: service?.locale?.name || null,
        //   };
        // });

        const phone = ws.phoneCode
          ? `${ws?.phoneCode}${ws?.phoneNumber}`
          : ws?.phoneNumber;
        return {
          name: ws.locale?.name || null,
          description: ws.locale?.description || null,
          latitude: ws.address?.latitude || null,
          longitude: ws.address?.longitude || null,
          city: ws.address?.city?.name || "",
          address: address || null,
          logoImage: process.env.WORKSTATION_LOGO_URL || null,
          operatingHours: operatingHours || [],
          distance: `${ws.distance ? ws.distance : 0} km`,
          phoneNumber: phone,
          rating: ws?.gmbSummary?.rating || "",
          reviewCount: ws?.gmbSummary?.reviewCount || 0,
          // categories,
          // services,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
        total: data?.total,
        page: data?.page,
        limit: data?.limit,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching Workstations:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching Workstations",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching workstations",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getAllServices(filters: GetAllServicesDto) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/service/list`;
    const authKey = process.env.DRAGON_AUTH_KEY;
    const imageBaseUrl = process.env.DRAGON_BUCKET_BASE_URL;

    const payloadObj = {
      ...filters,
      isRecommended: 1,
      visibleOnApp: true,
    };
    // After deleting is_recommended, payloadObj will not contain the is_recommended property (if it existed in filters),
    // and will always contain isRecommended: 1.
    delete payloadObj.is_recommended;

    // if (filters?.is_recommended !== undefined) {
    //   payloadObj["isRecommended"] = filters?.is_recommended ? 1 : 0;
    //   delete payloadObj.is_recommended;
    // }

    // petrominIT app always pass this to show trending services.
    if (filters?.most_booked_services !== undefined) {
      payloadObj["isMostBooked"] = filters?.most_booked_services ? 1 : 0;
      delete payloadObj.most_booked_services;
    }

    if (filters?.visibleOnWeb !== undefined) {
      payloadObj["visibleOnWeb"] = filters?.visibleOnWeb ? true : false;
      delete payloadObj.visibleOnWeb;
      // delete default visibleOnApp value
      delete payloadObj.visibleOnApp;
    }

    if (filters?.visibleOnGms !== undefined) {
      payloadObj["visibleOnGms"] = filters?.visibleOnGms ? true : false;
      delete payloadObj.visibleOnGms;
      // delete default visibleOnApp value
      delete payloadObj.visibleOnApp;
    }

    try {
      const response = await axios.post(baseUrl, payloadObj, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const services = data.services || [];

      const filteredData = services.map((singleService) => {
        const images = (singleService.images || []).map((singleImage) => ({
          url: singleImage.url,
          imageRole: singleImage.imageRole,
        }));

        let selectedImage =
          images.find((img) => img.imageRole === "COVER")?.url ||
          images[0]?.url ||
          PLACEHOLDERIMAGE.SERVICE;

        const imagePath = selectedImage;

        selectedImage = `${imageBaseUrl}${selectedImage}`;

        return {
          id: singleService?.id || null,
          categoryId: singleService?.category?.id || null,
          basePrice: singleService?.basePrice || null,
          totalPrice: singleService?.totalPrice || null,
          image: selectedImage,
          name: singleService?.locale?.name || null,
          description: singleService?.locale?.description || null,
          estimatedMinutes: singleService?.estimatedMinutes || null,
          is_recommended: singleService?.isRecommended || 0,
          service_duration: null,
          applicable_warranty: null,
          name_en: singleService?.slug || null,
          imagePath,
          benefits: singleService?.benefits || null,
          whatIsIncluded: singleService?.whatIsIncluded || null,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
        total: data?.total,
        page: data?.page,
        limit: data?.limit,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching workstations services:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching workstations services",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching workstations",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getAllServiceCategory(filters: GetAllServicesDto) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/service/category/list`;
    const authKey = process.env.DRAGON_AUTH_KEY;
    const imageBaseUrl = process.env.DRAGON_BUCKET_BASE_URL;

    const lang = filters?.langCode || "en";

    const payloadObj = {
      ...filters,
      visibleOnApp: true,
    };

    if (filters?.visibleOnWeb !== undefined) {
      payloadObj["visibleOnWeb"] = filters?.visibleOnWeb ? true : false;
      delete payloadObj.visibleOnWeb;
      // delete default visibleOnApp value
      delete payloadObj.visibleOnApp;
    }

    if (filters?.visibleOnGms !== undefined) {
      payloadObj["visibleOnGms"] = filters?.visibleOnGms ? true : false;
      delete payloadObj.visibleOnGms;
      // delete default visibleOnApp value
      delete payloadObj.visibleOnApp;
    }

    try {
      const response = await axios.post(baseUrl, payloadObj, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const serviceCategories = data.serviceCategories || [];
      const filteredData = serviceCategories.map((singleCategory) => {
        const imagePath = singleCategory?.image || PLACEHOLDERIMAGE.SERVICE;
        return {
          id: singleCategory?.id || null,
          image: `${imageBaseUrl}${imagePath}`,
          name: singleCategory?.locale?.name || null,
          description: singleCategory?.locale?.description || null,
          name_en: singleCategory?.slug || null,
          imagePath,
          servicesCount: singleCategory?.serviceCount,
          /** ✅ SUBCATEGORIES */
          subCategories: (singleCategory?.subCategories || []).map(
            (subCategory) => {
              const subLocale = Array.isArray(subCategory?.locales)
                ? subCategory.locales.find((l) => l.languageCode === lang)
                : subCategory?.locale;

              const img = subCategory?.image
                ? `${imageBaseUrl}${subCategory?.image}`
                : null;
              return {
                id: subCategory?.id ?? null,
                image: img,
                name: subLocale?.name ?? null,
                description: subLocale?.description ?? null,
              };
            },
          ),
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
        total: data?.total,
        page: data?.page,
        limit: data?.limit,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching service category:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching service category",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching service category",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getAllServiceSubCategory(filters: GetAllServicesDto) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/service/sub-category/list`;
    const authKey = process.env.DRAGON_AUTH_KEY;
    const imageBaseUrl = process.env.DRAGON_BUCKET_BASE_URL;

    try {
      const response = await axios.post(baseUrl, filters, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const subCategories = data.subCategories || [];

      const filteredData = subCategories.map((singleSubCategory) => {
        const imagePath = singleSubCategory?.image || PLACEHOLDERIMAGE.SERVICE;
        return {
          id: singleSubCategory?.id || null,
          image: `${imageBaseUrl}${imagePath}`,
          name: singleSubCategory?.locale?.name || null,
          description: singleSubCategory?.locale?.description || null,
          name_en: singleSubCategory?.slug || null,
          imagePath,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
        total: data?.total,
        page: data?.page,
        limit: data?.limit,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching service subcategory:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching service subcategory",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching service category",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getSingleService(id, filters) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/service/${id}`;
    const authKey = process.env.DRAGON_AUTH_KEY;
    const imageBaseUrl = process.env.DRAGON_BUCKET_BASE_URL;

    try {
      const response = await axios.get(baseUrl, {
        headers: {
          "auth-key": authKey,
          "accept-language": filters.langCode || "en",
        },
      });

      const data = response?.data ?? {};
      const service = data.service || [];

      if (!service || service.length === 0) {
        throw new NotFoundException({
          message: "Service not found",
          error: "Not Found",
          statusCode: HttpStatus.NOT_FOUND,
        });
      }

      const images =
        service?.images?.length > 0
          ? service.images.map((singleImage: { id: string; url: string }) => {
              const imagePath = singleImage?.url || PLACEHOLDERIMAGE.SERVICE;
              return {
                url: `${imageBaseUrl}${imagePath}`,
                imagePath,
              };
            })
          : [
              {
                url: `${imageBaseUrl}${PLACEHOLDERIMAGE.SERVICE}`,
                imagePath: PLACEHOLDERIMAGE.SERVICE,
              },
            ];

      const whenNeeded = service?.whenNeeded || [];
      const whenNeededArr = whenNeeded.map((item: any) => ({
        icon: `${imageBaseUrl}${item?.icon || null}`,
        text: item?.locale?.text || null,
        imagePath: item?.icon || null,
      }));

      const filteredData = {
        id: service?.id || null,
        name: service?.locale?.name || null,
        description: service?.locale?.description || null,
        price: {
          actual: service?.basePrice || null,
          original: service?.totalPrice || null,
        },
        specifications: {
          warranty: service?.warranty
            ? `${[
                service.warranty.warrantyValue
                  ? `${service.warranty.warrantyValue}`
                  : null,
                service.warranty.warrantyUnit || null,
                "warranty",
              ]
                .filter(Boolean)
                .join(" ")}${
                service.warranty.warrantyKm
                  ? ` or Every ${service.warranty.warrantyKm}km`
                  : ""
              }`.trim()
            : null,
          serviceDurationInMinutes: service?.estimatedMinutes,
          serviceInterval: service?.recommendation
            ? `Every ${[
                service.recommendation.recommendedAfterKm
                  ? `${service.recommendation.recommendedAfterKm}km`
                  : null,
                service.recommendation.recommendedAfterValue
                  ? `${service.recommendation.recommendedAfterValue} ${service.recommendation.recommendedAfterUnit || ""}`
                  : null,
              ]
                .filter(Boolean)
                .join(" ")}`
            : null,
          isCertifiedTechnicians: service.isCertifiedTechnicians,
          isGenuineParts: service.isGenuineParts,
        },
        images,
        category: {
          id: service?.category?.id || null,
          name: service?.category?.locale?.name || null,
          description: service?.category?.locale?.description || null,
        },
        whenNeeded: whenNeededArr,
        benefits: service?.benefits || null,
        whatIsIncluded: service?.whatIsIncluded || null,
      };
      return {
        success: true,
        message: "Success",
        result: filteredData,
      };
    } catch (error: any) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching service:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching service ",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching service",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
