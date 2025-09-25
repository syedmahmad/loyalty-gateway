import { Body, Controller, Post } from "@nestjs/common";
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
}
