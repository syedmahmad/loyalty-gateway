import { Body, Controller, Get, Param, Put } from "@nestjs/common";

import { UpdatePreferencesDto } from "../dto/update-preferences.dto";
import { PreferencesService } from "src/modules/petromin_it/preferences/preferences/preferences.service";

@Controller("preferences")
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  // GET /preferences/:customer_id
  @Get(":customer_id")
  async getPreferences(@Param("customer_id") customerUuid: string) {
    return await this.preferencesService.getByCustomerUuid(customerUuid);
  }

  // PUT /preferences/:customer_id
  /**
   * PUT /preferences/:customer_id
   *
   * Note for API consumers:
   *
   * If you are getting the error:
   * {
   *   "message": "property email_notification should not exist",
   *   "error": "Bad Request",
   *   "statusCode": 400
   * }
   *
   * This means your request body contains properties that are not allowed by the DTO or the validation pipe.
   *
   * Make sure your JSON body only includes the allowed fields as defined in UpdatePreferencesDto:
   * {
   *   "email_notification": 0,
   *   "whatsapp_notification": 1,
   *   "sms_notification": 1,
   *   "push_notification": 1,
   *   "location_access": 1,
   *   "biometric": 1
   * }
   *
   * Also, ensure your Content-Type is application/json and you are not sending extra fields.
   *
   * If you are still getting this error, check that your NestJS ValidationPipe is not misconfigured.
   *
   * The controller method is correct. If you want to allow partial updates, ensure your DTO uses optional properties (which it does).
   *
   * If you are using Postman/curl, make sure your JSON is valid and matches the DTO.
   */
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
