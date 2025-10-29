/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import { GetGoogleReviewsDto } from "../dto/workstation.dto";

@Injectable()
export class WorkstationsGmbService {
  async getAllGoogleReviews(filters: GetGoogleReviewsDto) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/workstation-gmb/google-reviews`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.post(baseUrl, filters, {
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
          data?.message ?? error.message
        );

        throw new HttpException(
          data?.message || "Error fetching google reviews",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching google reviews",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
