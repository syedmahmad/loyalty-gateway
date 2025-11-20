import { Body, Controller, Get, Patch, Post, Query } from "@nestjs/common";
import { NotificationService } from "./notification.service";
import {
  RegisterToken,
  SendNotification,
} from "src/modules/petromin_it/notifications/dto/notification.dto";

@Controller("notifications")
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post("register-token")
  async registerToken(@Body() body: RegisterToken) {
    return this.notificationService.saveDeviceToken(body);
  }

  @Post("send")
  async sendNotification(@Body() body: SendNotification) {
    return this.notificationService.sendToUser(body);
  }

  /**
   * ✅ Get all notifications for a specific user
   * Params:
   * - customer_id (uuid)
   * - page (default 1)
   * - offset (default 10)
   * - language_code (optional)
   */
  @Get()
  async getUserNotifications(
    @Query("customer_id") customer_id: string,
    @Query("page") page = 1,
    @Query("offset") offset = 10,
    @Query("language_code") language_code: string = "en",
  ) {
    return await this.notificationService.getUserNotifications(
      customer_id,
      Number(page),
      Number(offset),
      language_code,
    );
  }

  @Patch("mark-read")
  async markNotificationRead(
    @Body() body: { customer_id: string; notification_id: string },
  ) {
    return await this.notificationService.markNotificationAsRead(
      body.customer_id,
      body.notification_id,
    );
  }

  /**
   * ✅ NEW — Get device tokens for multiple mobile numbers
   */
  // @Post("get-device-tokens")
  // async getDeviceTokens(@Body() body: { mobileNumbers: string[] }) {
  //   return await this.notificationService.getDeviceTokens(body.mobileNumbers);
  // }
}
