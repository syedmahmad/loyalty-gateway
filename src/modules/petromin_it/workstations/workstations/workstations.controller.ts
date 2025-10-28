import { Controller, Post, Body, Get, Query } from "@nestjs/common";
import { WorkstationsService } from "./workstations.service";
import {
  GetAllServiceCategoryDto,
  GetAllServicesDto,
  GetAllServiceSubCategoryDto,
} from "../dto/workstation.dto";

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

  @Get("/get-all-services")
  async getAllServices(@Query() query: GetAllServicesDto) {
    return this.workstationsService.getAllServices(query);
  }

  @Get("/get-all-service-category")
  async getAllServiceCategory(@Query() query: GetAllServiceCategoryDto) {
    return this.workstationsService.getAllServiceCategory(query);
  }

  @Get("/get-all-service-subcategory")
  async getAllServiceSubCategory(@Query() query: GetAllServiceSubCategoryDto) {
    return this.workstationsService.getAllServiceSubCategory(query);
  }
}
