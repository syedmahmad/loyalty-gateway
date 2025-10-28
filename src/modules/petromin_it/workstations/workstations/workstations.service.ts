/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";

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

  async getWorkstations(
    limit: number = 20,
    latitude: number,
    longitude: number,
    language_code: string
  ) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/workstation`;
    const queryParams = [
      `latitude=${latitude}`,
      `longitude=${longitude}`,
      `langCode=${language_code}`,
    ];
    if (limit !== undefined && limit !== null) {
      queryParams.unshift(`page=1&limit=${limit}`);
    }
    const apiUrl = `${baseUrl}?${queryParams.join("&")}`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.get(apiUrl, {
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

        return {
          name: ws.locale?.name || null,
          description: ws.locale?.description || null,
          latitude: ws.address?.latitude || null,
          longitude: ws.address?.longitude || null,
          city: ws.address?.city?.name || "",
          address: address || null,
          logoImage: process.env.WORKSTATION_LOGO_URL || null,
          operatingHours: operatingHours || [],
          distance: `${ws.distance ? ws.distance.toFixed(2) : 0} km`,
          phoneNumber: `${ws.phoneCode ? ws.phoneNumber : ""}`,
          rating: "",
          reviewCount: "",
          categories,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching Workstations:",
          data?.message ?? error.message
        );

        throw new HttpException(
          data?.message || "Error fetching Workstations",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching workstations",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getAllServices(filters: {
    search?: string;
    status?: string;
    offset?: number;
    limit?: number;
    categoryIds?: string;
    subCategoryIds?: string;
  }) {
    const {
      search,
      status,
      offset = 1,
      limit = 10,
      categoryIds,
      subCategoryIds,
    } = filters;

    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/workstation-service`;

    const queryParams: string[] = [];
    if (search) queryParams.push(`search=${search}`);
    if (status) queryParams.push(`status=${status}`);
    if (offset) queryParams.push(`offset=${offset}`);
    if (limit) queryParams.push(`limit=${limit}`);
    if (categoryIds) queryParams.push(`categoryIds=${categoryIds}`);
    if (subCategoryIds) queryParams.push(`subCategoryIds=${subCategoryIds}`);

    const apiUrl = `${baseUrl}?${queryParams.join("&")}`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.get(apiUrl, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const services = data.services || [];
      const filteredData = services.map((singleService) => {
        return {
          id: singleService.id || null,
          basePrice: singleService.basePrice || null,
          totalPrice: singleService.totalPrice || null,
          image: singleService.image || null,
          status: singleService.status || null,
          name: singleService.locale.name || null,
          description: singleService.locale.description || null,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching workstations services:",
          data?.message ?? error.message
        );

        throw new HttpException(
          data?.message || "Error fetching workstations services",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching workstations",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getAllServiceCategory(filters: {
    search?: string;
    status?: string;
    offset?: number;
    limit?: number;
  }) {
    const { search, status, offset = 1, limit = 10 } = filters;

    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/service-category`;

    const queryParams: string[] = [];
    if (search) queryParams.push(`search=${search}`);
    if (status) queryParams.push(`status=${status}`);
    if (offset) queryParams.push(`offset=${offset}`);
    if (limit) queryParams.push(`limit=${limit}`);

    const apiUrl = `${baseUrl}?${queryParams.join("&")}`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.get(apiUrl, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const serviceCategories = data.serviceCategories || [];
      const filteredData = serviceCategories.map((singleCategory) => {
        return {
          id: singleCategory.id || null,
          status: singleCategory.status || null,
          image: singleCategory.image || null,
          name: singleCategory.locale.name || null,
          description: singleCategory.locale.description || null,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching service category:",
          data?.message ?? error.message
        );

        throw new HttpException(
          data?.message || "Error fetching service category",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching service category",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getAllServiceSubCategory(filters: {
    search?: string;
    status?: string;
    categoryIds?: string;
    page?: number;
    limit?: number;
    langCode?: string;
  }) {
    const {
      search,
      status,
      page,
      limit,
      categoryIds,
      langCode = "en",
    } = filters;

    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/service-sub-categories`;

    const queryParams: string[] = [];
    if (search) queryParams.push(`search=${search}`);
    if (status) queryParams.push(`status=${status}`);
    if (categoryIds) queryParams.push(`categoryIds=${categoryIds}`);
    if (page) queryParams.push(`page=${page}`);
    if (limit) queryParams.push(`limit=${limit}`);
    if (langCode) queryParams.push(`langCode=${langCode}`);

    const apiUrl = `${baseUrl}?${queryParams.join("&")}`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.get(apiUrl, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const subCategories = data.subCategories || [];
      const filteredData = subCategories.map((singleSubCategory) => {
        return {
          id: singleSubCategory.id || null,
          status: singleSubCategory.status || null,
          image: singleSubCategory.image || null,
          name: singleSubCategory.locale.name || null,
          description: singleSubCategory.locale.description || null,
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching service subcategory:",
          data?.message ?? error.message
        );

        throw new HttpException(
          data?.message || "Error fetching service subcategory",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching service category",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
