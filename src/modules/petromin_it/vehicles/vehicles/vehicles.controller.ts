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
