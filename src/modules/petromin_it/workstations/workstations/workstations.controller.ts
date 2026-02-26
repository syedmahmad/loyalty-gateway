import { Controller, Post, Body, Query, Param, Version } from "@nestjs/common";
import { WorkstationsService } from "./workstations.service";
import {
  GetAllServicesDto,
  GetSingleServiceDto,
  GetWorkstationServicesDto,
  GetWorkstationServicesV1Dto,
} from "../dto/workstation.dto";

@Controller("workstations")
export class WorkstationsController {
  constructor(private readonly workstationsService: WorkstationsService) {}

  // POST /workstations
  // ✅ OLD route still works: POST /workstations
  @Post("")
  async getWorkstations(@Body() requestBody: GetWorkstationServicesDto) {
    return this.workstationsService.getWorkstations(requestBody);
  }

  // ✅ OLD route still works: POST /workstations/get-all
  @Post("/get-all")
  async getWorkstationsV1(@Body() requestBody: GetWorkstationServicesV1Dto) {
    return this.workstationsService.getWorkstationsV1(requestBody);
  }

  // ✅ NEW versioned route: POST /v1/workstations/get-all
  @Version("1")
  @Post("/get-all")
  async getWorkstationsV1_v1(@Body() requestBody: GetWorkstationServicesV1Dto) {
    return this.workstationsService.getWorkstationsV2(requestBody);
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

  @Post("/get-single-service/:id")
  async getSingleServices(
    @Param("id") id: string,
    @Body() body: GetSingleServiceDto,
  ) {
    return this.workstationsService.getSingleService(id, body);
  }
}
