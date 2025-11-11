import { Controller, Post, Body, Param } from "@nestjs/common";
import { ServicesService } from "./services.service";
import { GetServicesPackageDto, GetSinglePackageDto } from "../dto/service.dto";

@Controller("services")
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post("/package")
  async getPackages(@Body() requestBody: GetServicesPackageDto) {
    return this.servicesService.getPackages(requestBody);
  }

  @Post("/get-single-package/:id")
  async getSinglePackage(
    @Param("id") id: string,
    @Body() body: GetSinglePackageDto,
  ) {
    return this.servicesService.getSinglePackage(id, body);
  }
}
