import { Injectable } from "@nestjs/common";
import { HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import {
  RegisterToken,
  SendNotification,
} from "src/modules/petromin_it/notifications/dto/notification.dto";

@Injectable()
export class NotificationService {
  constructor() {}

  async saveDeviceToken(body: RegisterToken) {
    try {
      const response = await axios.post("/notifications/register-token", body);
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error saving device token:",
          data?.message ?? error.message,
        );
        throw new HttpException(
          data?.message || "Failed to save device token",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      if (error instanceof Error) {
        console.error("Error saving device token:", error.message);
        throw new Error(error.message);
      }

      throw new Error("Unknown error occurred while saving device token");
    }
  }

  async sendToUser(body: SendNotification) {
    try {
      const response = await axios.post("/notifications/send", body);
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error sending notification:",
          data?.message ?? error.message,
        );
        throw new HttpException(
          data?.message || "Failed to send notification",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while sending notification",
        error instanceof AxiosError && error.response?.status
          ? error.response.status
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
