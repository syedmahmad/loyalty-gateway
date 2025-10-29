/* eslint-disable prettier/prettier */
import { Controller, Post, Body } from "@nestjs/common";
import { WorkstationsService } from "./workstations.service";
import { GetAllServicesDto } from "../dto/workstation.dto";

interface WorkstationsRequestDto {
  limit?: number;
  latitude: number;
  longitude: number;
  language_code?: string;
}

@Controller("workstations")
export class WorkstationsController {
  constructor(private readonly workstationsService: WorkstationsService) {}

  // POST /workstations
  @Post("")
  async getWorkstations(@Body() requestBody: WorkstationsRequestDto) {
    const { limit, latitude, longitude, language_code = "en" } = requestBody;

    return this.workstationsService.getWorkstations(
      limit,
      latitude,
      longitude,
      language_code
    );
  }

  @Post("/get-all-services")
  async getAllServices(@Body() body: GetAllServicesDto) {
    return this.workstationsService.getAllServices(body);
  }

  @Post("/get-all-service-category")
  async getAllServiceCategory(@Body() body: GetAllServicesDto) {
    return this.workstationsService.getAllServiceCategory(body);
  }

  @Post("/get-all-service-subcategory")
  async getAllServiceSubCategory(@Body() body: GetAllServicesDto) {
    return this.workstationsService.getAllServiceSubCategory(body);
  }
}
