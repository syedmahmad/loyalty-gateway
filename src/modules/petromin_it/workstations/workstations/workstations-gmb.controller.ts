import { Controller, Get, Query } from "@nestjs/common";
import { WorkstationsGmbService } from "./workstations-gmb.service";

@Controller("workstations-gmb")
export class WorkstationsGmbController {
  constructor(
    private readonly workstationsGmbService: WorkstationsGmbService,
  ) {}

  @Get("/google-reviews")
  async getAllGoogleReviews(
    @Query("authorName") authorName: string,
    @Query("page") page: number,
    @Query("limit") limit: number,
  ) {
    return this.workstationsGmbService.getAllGoogleReviews({
      authorName,
      page,
      limit,
    });
  }
}
