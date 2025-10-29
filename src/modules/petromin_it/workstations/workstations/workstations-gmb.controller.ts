import { Body, Controller, Post } from "@nestjs/common";
import { WorkstationsGmbService } from "./workstations-gmb.service";
import { GetGoogleReviewsDto } from "../dto/workstation.dto";

@Controller("workstations-gmb")
export class WorkstationsGmbController {
  constructor(
    private readonly workstationsGmbService: WorkstationsGmbService,
  ) {}

  @Post("/google-reviews")
  async getAllGoogleReviews(@Body() body: GetGoogleReviewsDto) {
    return this.workstationsGmbService.getAllGoogleReviews(body);
  }
}
