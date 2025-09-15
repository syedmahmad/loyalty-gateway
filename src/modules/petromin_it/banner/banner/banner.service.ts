/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// The imports themselves are correct:
import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";

@Injectable()
export class BannerService {
  async getBanners() {
    const cmsUrl = process.env.CMS_BASE_URL;
    const assetBase = process.env.CMS_ASSETS_URL;
    try {
      const response = await axios.get(cmsUrl);
      const data = response?.data?.data ?? [];

      const imageKeys = [
        "DesktopImage",
        "DesktopImageAr",
        "MobileImage",
        "MobileImageAr",
      ];

      const transformed = data.map((item: any) => {
        imageKeys.forEach((key) => {
          if (
            item[key] &&
            typeof item[key] === "string" &&
            !/^https?:\/\//i.test(item[key])
          ) {
            item[key] = `${assetBase}/${item[key]}`;
          }
        });
        return item;
      });

      return {
        success: true,
        message: "Success",
        result: transformed,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error("Error fetching Banner:", data?.message ?? error.message);
        // Instead of throwing a generic Error, throw a NestJS HttpException to propagate the actual error message and status code to the client (e.g., Postman)
        throw new HttpException(
          data?.message || "Error fetching Banner",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching banner",
        error instanceof AxiosError && error.response?.status
          ? error.response.status
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
