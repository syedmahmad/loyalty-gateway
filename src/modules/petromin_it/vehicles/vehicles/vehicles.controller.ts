import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { VehiclesService } from "./vehicles.service";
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

  @Get("/service-list/:customerId")
  async getServiceList(
    @Req() req: Request,
    @Param("customerId") customerId: string,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;
    return await this.service.getServiceList(tenantId, bUId, customerId);
  }
}
