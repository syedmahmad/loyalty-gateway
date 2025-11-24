import { Body, Controller, Post } from "@nestjs/common";
import { LeadService } from "./lead.service";
import { CreateLeadDto } from "../dto/lead.dto";

@Controller("lead")
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @Post("/create")
  async create(@Body() payloads: CreateLeadDto) {
    return this.leadService.create(payloads);
  }
}
