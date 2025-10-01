import { Controller, Get, Query, Req } from "@nestjs/common";
import { RuleService } from "./rule.service";

@Controller("rules")
export class RuleController {
  constructor(private readonly ruleService: RuleService) {}

  // GET /rules/event-based/:campaignId/:ruleId
  @Get("event-based")
  async getEventBasedRule(
    @Req() req: Request,
    @Query("language_code") language_code: any,
  ) {
    const tenantUuId = req.headers["x-tenant-id"] as string;
    const business_unit_id = req.headers["x-business-unit-id"] as string;
    return await this.ruleService.getEventBasedRule(
      tenantUuId,
      business_unit_id,
      language_code,
    );
  }
}
