/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";

@Injectable()
export class WorkstationsService {
  async getWorkstations(
    limit: number,
    latitude: number,
    longitude: number,
    language_code: string,
  ) {
    const apiUrl = `${process.env.DRAGON_WORKSHOPS_URL}/workstation?limit=${limit}&latitude=${latitude}&longitude=${longitude}&langCode=${language_code}`;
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
          ws.categories?.map((cat) => cat.locale?.name).filter(Boolean) || [];
        const subCategories =
          ws.subCategories?.map((sub) => sub.locale?.name).filter(Boolean) ||
          [];

        return {
          name: ws.locale?.name || null,
          description: ws.locale?.description || null,
          latitude: ws.address?.latitude || null,
          longitude: ws.address?.longitude || null,
          categories,
          subCategories,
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
