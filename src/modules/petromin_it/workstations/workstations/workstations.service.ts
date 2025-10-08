/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";

@Injectable()
export class WorkstationsService {
  async getWorkstations(
    limit: number,
    latitude: number,
    longitude: number,
    langCode: string,
  ) {
    const apiUrl = `${process.env.DRAGON_WORKSHOPS_URL1}/workshop?limit=${limit}&latitude=${latitude}&longitude=${longitude}&langCode=${langCode}`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.get(apiUrl, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};

      // Get workshops safely
      // const workshops = data?.workshops ?? [];

      // // Map and filter relevant fields
      // const filteredData = workshops.map((ws) => {
      //   // Extract category names by language
      //   const categories =
      //     ws.categories?.map((cat) => {
      //       const en =
      //         cat.localizations?.find((loc) => loc.language.code === "en")
      //           ?.name || null;
      //       const ar =
      //         cat.localizations?.find((loc) => loc.language.code === "ar")
      //           ?.name || null;
      //       return { en, ar };
      //     }) ?? [];

      //   // Extract subcategory names by language
      //   const subCategories =
      //     ws.subCategories?.map((sub) => {
      //       const en =
      //         sub.localizations?.find((loc) => loc.language.code === "en")
      //           ?.name || null;
      //       const ar =
      //         sub.localizations?.find((loc) => loc.language.code === "ar")
      //           ?.name || null;
      //       return { en, ar };
      //     }) ?? [];

      //   // Return structured workshop data
      //   return {
      //     id: ws.id,
      //     name: ws.locale?.name,
      //     latitude: ws.address?.latitude,
      //     longitude: ws.address?.longitude,
      //     categories,
      //     subCategories,
      //   };
      // });

      // console.log(filteredData);

      return {
        success: true,
        message: "Success",
        result: data,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching Workstations:",
          data?.message ?? error.message,
        );
        // Instead of throwing a generic Error, throw a NestJS HttpException to propagate the actual error message and status code to the client (e.g., Postman)
        throw new HttpException(
          data?.message || "Error fetching Workstations",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching workstations",
        error instanceof AxiosError && error.response?.status
          ? error.response.status
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
