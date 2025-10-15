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
    @Query("customer_id") customer_id: any,
  ) {
    const tenantId = req["tenant_id"] as string;
    const bUId = req["BU_id"] as string;

    return await this.ruleService.getEventBasedRule(
      tenantId,
      bUId,
      customer_id,
      language_code,
    );
  }
}
