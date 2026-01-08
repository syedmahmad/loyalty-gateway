import { Injectable } from "@nestjs/common";
import { HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import {
  GetOtpDto,
  VerifyOtpDto,
  RegisterFromSpareitDto,
} from "src/modules/petromin_it/auth/dto/auth.dto";

@Injectable()
export class AuthService {
  constructor() {}

  async getOtp(body: GetOtpDto) {
    try {
      const response = await axios.post("/auth/get-otp", body);
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error("Error getting OTP:", data?.message ?? error.message);
        throw new Error(data?.message || "Failed to get OTP");
      }

      if (error instanceof Error) {
        console.error("Error getting OTP:", error.message);
        throw new Error(error.message);
      }

      throw new Error("Unknown error occurred while getting OTP");
    }
  }

  async verifyOtp(body: VerifyOtpDto) {
    try {
      const response = await axios.post("/auth/verify-otp", body);

      //   const baseUrl = `${req.protocol}://${req.get("host")}`;
      //   const updatedData = response?.data.map((item) => ({
      //     ...item,
      //     qr_code_url: `${baseUrl}${item.qr_code_url}`,
      //   }));
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error("Error verifying OTP:", data?.message ?? error.message);
        // Instead of throwing a generic Error, throw a NestJS HttpException to propagate the actual error message and status code to the client (e.g., Postman)
        throw new HttpException(
          data?.message || "Failed to verify OTP",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while verifying OTP",
        error instanceof AxiosError && error.response?.status
          ? error.response.status
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async selectProfile(selected_customer: string, mobileNumber: string) {
    try {
      const response = await axios.post("/auth/select-profile", {
        selected_customer,
        mobileNumber,
      });

      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error selecting profile:",
          data?.message ?? error.message,
        );
        // Instead of throwing a generic Error, throw a NestJS HttpException to propagate the actual error message and status code to the client (e.g., Postman)
        throw new HttpException(
          data?.message || "Failed to select profile",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    }
  }

  async registerFromSpareit(body: RegisterFromSpareitDto) {
    try {
      const response = await axios.post("/auth/register-from-spareit", body);
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error registering from Petromin:",
          data?.message ?? error.message,
        );
        throw new HttpException(
          data?.message || "Failed to register from Petromin",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while registering from Petromin",
        error instanceof AxiosError && error.response?.status
          ? error.response.status
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
