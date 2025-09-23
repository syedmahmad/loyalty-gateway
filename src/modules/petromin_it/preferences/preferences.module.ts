import { Module } from "@nestjs/common";
import { PreferencesController } from "./preferences/preferences.controller";
import { PreferencesService } from "./preferences/preferences.service";

@Module({
  controllers: [PreferencesController],
  providers: [PreferencesService],
})
export class PreferencesModule {}
