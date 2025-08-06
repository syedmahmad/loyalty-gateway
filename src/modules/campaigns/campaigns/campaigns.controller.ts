import { Controller, Get, Param, Query, Req } from "@nestjs/common";
import { CampaignsService } from "./campaigns.service";

@Controller("campaigns")
export class CampaignsController {
  constructor(private readonly campaignService: CampaignsService) {}
  @Get()
  async findAll(@Req() req: Request, @Query("uuid") uuid?: string) {
    const tenantId = req["tenant_id"] as string;
    const BUId = req["BU_id"] as string;
    return this.campaignService.findAll(tenantId, BUId, uuid ?? "");
  }

  @Get("/:uuid")
  async getSingleCampaign(@Param("uuid") campaignUuid: string) {
    return this.campaignService.getSingleCampaign(campaignUuid);
  }
}
