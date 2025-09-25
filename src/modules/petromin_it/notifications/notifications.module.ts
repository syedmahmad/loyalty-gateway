import { Module } from "@nestjs/common";
import { NotificationController } from "./notifications/notification.controller";
import { NotificationService } from "./notifications/notification.service";

@Module({
  controllers: [NotificationController],
  providers: [NotificationService],
})
export class NotificationsModule {}
