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

  /**
   * ✅ Fetch user notifications with pagination and unread count
   */
  async getUserNotifications(
    customer_id: string,
    page = 1,
    offset = 10,
    language_code?: string,
  ) {
    try {
      const response = await axios.get(`/notifications`, {
        params: { customer_id, page, offset, language_code },
      });
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching notifications:",
          data?.message ?? error.message,
        );
        throw new HttpException(
          data?.message || "Failed to fetch notifications",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      throw new Error("Unknown error occurred while fetching notifications");
    }
  }

  /**
   * ✅ Mark a notification as read
   */
  async markNotificationAsRead(customer_id: string, notification_id: string) {
    try {
      const response = await axios.patch(`/notifications/mark-read`, {
        customer_id,
        notification_id,
      });
      return response.data;
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error marking notification as read:",
          data?.message ?? error.message,
        );
        throw new HttpException(
          data?.message || "Failed to mark notification as read",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      throw new Error("Unknown error occurred while marking notification read");
    }
  }

  // /**
  //  * ✅ NEW — Fetch device tokens for multiple mobile numbers
  //  */
  // async getDeviceTokens(mobileNumbers: string[]) {
  //   try {
  //     const response = await axios.post(`/notifications/device-tokens`, {
  //       mobileNumbers,
  //     });
  //     return response.data;
  //   } catch (error: unknown) {
  //     if (error instanceof AxiosError) {
  //       const data = error.response?.data as { message?: string };
  //       throw new HttpException(
  //         data?.message || "Failed to fetch device tokens",
  //         error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
  //       );
  //     }
  //     throw new Error("Unknown error occurred while getting device tokens");
  //   }
  // }
}
