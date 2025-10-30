import { Controller, Post, Body } from "@nestjs/common";
import { ServicesService } from "./services.service";
import { GetServicesPackageDto } from "../dto/service.dto";

@Controller("services")
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post("/package")
  async getPackages(@Body() requestBody: GetServicesPackageDto) {
    return this.servicesService.getPackages(requestBody);
  }
}
