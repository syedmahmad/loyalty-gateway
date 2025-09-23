import { Body, Controller, Get, Param, Put } from "@nestjs/common";

import { UpdatePreferencesDto } from "../dto/update-preferences.dto";
import { PreferencesService } from "src/modules/petromin_it/preferences/preferences/preferences.service";

@Controller("preferences")
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  // GET /petromin-it/preferences/:customer_id
  @Get(":customer_id")
  async getPreferences(@Param("customer_id") customerUuid: string) {
    return await this.preferencesService.getByCustomerUuid(customerUuid);
  }

  // PUT /petromin-it/preferences/:customer_id
  @Put(":customer_id")
  async updatePreferences(
    @Param("customer_id") customerUuid: string,
    @Body() dto: UpdatePreferencesDto,
  ) {
    return await this.preferencesService.updateByCustomerUuid(
      customerUuid,
      dto,
    );
  }
}
