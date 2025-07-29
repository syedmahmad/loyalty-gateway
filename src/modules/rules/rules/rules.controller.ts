import { Controller, Get, Query, Req } from "@nestjs/common";
import { Request } from "express";
import { RulesService } from "./rules.service";

@Controller("rules")
export class RulesController {
  constructor(private readonly rulesService: RulesService) {}
  @Get()
  async findAll(@Req() req: Request, @Query("name") name?: string) {
    const tenantUuId = req.headers["x-tenant-id"] as string;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.rulesService.findAll(tenantUuId, name ?? "");
  }
}
