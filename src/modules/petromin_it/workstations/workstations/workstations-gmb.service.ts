/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";

@Injectable()
export class WorkstationsGmbService {
  async getAllGoogleReviews(filters: {
    page: number;
    limit: number;
    rating?: number;
    language?: string;
    authorName?: string;
    workstationId?: number;
    sortBy?: string;
    order?: "ASC" | "DESC";
  }) {
    const {
      page = 1,
      limit = 5,
      rating,
      language,
      authorName,
      workstationId,
      sortBy = "createdAt",
      order = "DESC",
    } = filters;

    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/workstation-gmb/google-reviews`;

    // dynamically build query params only if values exist
    const queryParams: string[] = [];

    if (page) queryParams.push(`page=${page}`);
    if (limit) queryParams.push(`limit=${limit}`);
    if (rating) queryParams.push(`rating=${rating}`);
    if (language) queryParams.push(`language=${language}`);
    if (authorName)
      queryParams.push(`authorName=${encodeURIComponent(authorName)}`);
    if (workstationId) queryParams.push(`workstationId=${workstationId}`);
    if (sortBy) queryParams.push(`sortBy=${sortBy}`);
    if (order) queryParams.push(`order=${order}`);

    const apiUrl = `${baseUrl}?${queryParams.join("&")}`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.get(apiUrl, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      return {
        success: true,
        message: "Success",
        result: data,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching google reviews:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching google reviews",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching google reviews",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
