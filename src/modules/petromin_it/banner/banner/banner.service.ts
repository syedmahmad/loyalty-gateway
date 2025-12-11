/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// The imports themselves are correct:
import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";

@Injectable()
export class BannerService {
  async getBanners(filter = "", page = "", languageCode: string = "en") {
    const cmsUrl = `${process.env.CMS_BASE_URL}?page=${page}&filter=${filter}&langcode=${languageCode}`;
    const assetBase = process.env.CMS_ASSETS_URL;
    try {
      const response = await axios.get(cmsUrl);

      const data = response?.data?.data ?? [];
      // Map the API's image keys to the output keys and append assetBase
      const transformed = data.map((item: any) => {
        return {
          ...item,
          desktop_image: item.desktop_image
            ? `${assetBase}/${item.desktop_image}`
            : null,
          mobile_image: item.mobile_image
            ? `${assetBase}/${item.mobile_image}`
            : null,
        };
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
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching banner",
        error instanceof AxiosError && error.response?.status
          ? error.response.status
          : HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
