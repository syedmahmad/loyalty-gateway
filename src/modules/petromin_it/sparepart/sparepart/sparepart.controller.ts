import { Body, Controller, Post } from "@nestjs/common";
import { SparepartService } from "./sparepart.service";
import { GetManufacturerDto } from "../dto/sparepart.dto";

@Controller("sparepart")
export class SparepartController {
  constructor(private readonly sparepartService: SparepartService) {}

  @Post("manufacturers")
  async getManufacturers(@Body() payloads: GetManufacturerDto) {
    return this.sparepartService.getManufacturers(payloads);
  }
}
