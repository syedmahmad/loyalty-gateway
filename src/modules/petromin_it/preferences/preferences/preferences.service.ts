import { Injectable } from "@nestjs/common";
import { HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import { UpdatePreferencesDto } from "../dto/update-preferences.dto";

@Injectable()
export class PreferencesService {
  constructor() {}

  async getByCustomerUuid(customerUuid: string) {
    try {
      const response = await axios.get(`/preferences/${customerUuid}`);
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        throw new HttpException(
          data?.message || "Failed to get preferences",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      throw new HttpException(
        "Unknown error occurred while getting preferences",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateByCustomerUuid(customerUuid: string, dto: UpdatePreferencesDto) {
    try {
      const response = await axios.put(`/preferences/${customerUuid}`, dto);
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        throw new HttpException(
          data?.message || "Failed to update preferences",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      throw new HttpException(
        "Unknown error occurred while updating preferences",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
