import { Controller, Get, Param, Query, Req } from "@nestjs/common";
import { CampaignsService } from "./campaigns.service";

@Controller("campaigns")
export class CampaignsController {
  constructor(private readonly campaignService: CampaignsService) {}
  @Get()
  async findAll(@Req() req: Request, @Query("name") name?: string) {
    const tenantUuId = req.headers["x-tenant-id"] as string;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.campaignService.findAll(tenantUuId, name ?? "");
  }

  @Get("/:uuid")
  async getSingleCampaign(@Param("uuid") campaignUuid: string) {
    return this.campaignService.getSingleCampaign(campaignUuid);
  }
}
