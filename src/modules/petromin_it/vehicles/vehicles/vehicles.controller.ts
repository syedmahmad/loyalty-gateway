import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from "@nestjs/common";
import { Request } from "express";
import { VehiclesService } from "./vehicles.service";
import {
  CreateCarListingDto,
  MarkVehicleSoldDto,
} from "../dto/create-car-listing.dto";
import { GogoWebhookDto } from "../dto/gogo-webhook.dto";
// import { CreateVehicleDto } from "../dto/create-vehicle.dto";

@Controller("vehicles")
export class VehiclesController {
  constructor(private readonly service: VehiclesService) {}

  @Get("/:customerId")
  async getCustomerVehicle(
    @Req() req: Request,
    @Param("customerId") customerId: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.getCustomerVehicle(customerId, tenantId, bUId);
  }

  @Post("delete")
  async deleteCustomerVehicle(@Req() req: Request, @Body() body: any) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.deleteCustomerVehicle(tenantId, bUId, body);
  }

  @Post("manage")
  async addCustomerVehicle(@Req() req: Request, @Body() body: any) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.addCustomerVehicle(tenantId, bUId, body);
  }

  @Post("upload/images")
  async addCustomerVehicleImages(@Req() req: Request, @Body() body: any) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.addCustomerVehicleImages(tenantId, bUId, body);
  }

  @Post("/service-feedback")
  async addServiceFeedback(@Body() body: any) {
    return await this.service.addServiceFeedback(body);
  }

  @Get("/get-last-feedback/:customerId")
  async getLastFeedback(
    @Req() req: Request,
    @Param("customerId") customerId: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.getLastFeedback(tenantId, bUId, customerId);
  }

  @Post("/service-list")
  async getServiceList(
    @Req() req: Request,
    @Body() body: { customer_id: string; plateNo: string },
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.getServiceList(
      tenantId,
      bUId,
      body.customer_id,
      body.plateNo,
    );
  }

  @Post("/self-listing-webhook")
  async receiveWebhook(@Req() req: Request, @Body() dto: GogoWebhookDto) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.handleGogoWebhook(tenantId, bUId, dto);
  }

  @Post("/self-listing")
  async selfListingApi(@Req() req: Request, @Body() body: CreateCarListingDto) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.selfListing(tenantId, bUId, body);
  }

  @Patch("/mark-sold")
  async markSold(@Req() req: Request, @Body() body: MarkVehicleSoldDto) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.markSold(tenantId, bUId, body);
  }

  @Delete("delete-self-listing")
  async deleteVehicleFromGogo(
    @Req() req: Request,
    @Body() dto: MarkVehicleSoldDto,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.removeVehicleFromGogoMotor(tenantId, bUId, dto);
  }

  @Patch("update-self-listing-details")
  async updateSelfListingDetails(
    @Req() req: Request,
    @Body() dto: MarkVehicleSoldDto,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.updateVehicleDetailsOnGogoMotor(
      tenantId,
      bUId,
      dto,
    );
  }
}
