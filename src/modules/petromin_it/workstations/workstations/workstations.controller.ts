import { Controller, Post, Body } from "@nestjs/common";
import { WorkstationsService } from "./workstations.service";

interface WorkstationsRequestDto {
  limit?: number;
  latitude: number;
  longitude: number;
  langCode?: string;
}

@Controller("workstations")
export class WorkstationsController {
  constructor(private readonly workstationsService: WorkstationsService) {}

  // POST /workstations
  @Post("")
  async getWorkstations(@Body() requestBody: WorkstationsRequestDto) {
    const { limit = 5, latitude, longitude, langCode = "en" } = requestBody;

    return this.workstationsService.getWorkstations(
      limit,
      latitude,
      longitude,
      langCode,
    );
  }
}
