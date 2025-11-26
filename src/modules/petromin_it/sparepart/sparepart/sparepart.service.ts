/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import { GetManufacturerDto } from "../dto/sparepart.dto";

@Injectable()
export class SparepartService {
  async getManufacturers(payloads: GetManufacturerDto) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/manufacturers`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.post(baseUrl, payloads, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const manufacturers = data.manufacturers || [];

      const filteredData = manufacturers.map((singleManufacturer) => {
        return {
          id: singleManufacturer?.id || null,
          logoUrl: singleManufacturer?.logoUrl || null,
          isVisibleOnWebsite: singleManufacturer?.isVisibleOnWebsite || null,
          manufacturerName:
            singleManufacturer?.locale?.manufacturerName || null,
        };
      });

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
          "Error while fetching manufacturers:",
          data?.message ?? error.message
        );

        throw new HttpException(
          data?.message || "Error while fetching manufacturers",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while Error while fetching manufacturers",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
