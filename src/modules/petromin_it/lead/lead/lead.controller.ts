import { Body, Controller, Headers, Post } from "@nestjs/common";
import { LeadService } from "./lead.service";
import { CreateLeadDto } from "../dto/lead.dto";

@Controller("lead")
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @Post("/create")
  async create(
    @Body() payloads: CreateLeadDto,
    @Headers() headers: Record<string, string>
  ) {
    return this.leadService.create(payloads, headers);
  }
}
