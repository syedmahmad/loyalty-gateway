import { Controller, Get, Param, Query } from "@nestjs/common";
import { CampaignsService } from "./campaigns.service";

@Controller("campaigns")
export class CampaignsController {
  constructor(private readonly campaignService: CampaignsService) {}
  @Get(":client_id")
  async findAll(
    @Param("client_id") client_id: number,
    @Query("name") name?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.campaignService.findAll(client_id, name ?? "");
  }

  @Get("/:id/benefits")
  async getSingleCampaignBenefits(@Param("id") client_id: number) {
    return this.campaignService.getSingleCampaignBenefits(client_id);
  }
}
