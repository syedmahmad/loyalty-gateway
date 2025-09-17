// profile.controller.ts
import { Body, Controller, Get, Param, Put, Post } from "@nestjs/common";
import { CustomerProfileService } from "./profile.service";
import {
  ReferByDto,
  RequestDeletionDto,
  UpdateProfileDto,
} from "../dto/profile.dto";

@Controller("customer/profile")
export class CustomerProfileController {
  constructor(
    private readonly customerProfileService: CustomerProfileService,
  ) {}

  @Get(":uuid")
  getProfile(@Param("uuid") uuid: string) {
    return this.customerProfileService.getProfile(uuid);
  }

  @Put(":uuid")
  async updateProfile(
    @Param("uuid") uuid: string,
    @Body() body: UpdateProfileDto,
  ) {
    return this.customerProfileService.updateProfile(uuid, {
      ...body,
      name: `${body.first_name ?? ""} ${body.last_name ?? ""}`.trim(),
    });
  }

  @Post(":uuid")
  deleteProfile(@Param("uuid") uuid: string, @Body() body: RequestDeletionDto) {
    return this.customerProfileService.deleteProfile(uuid, body);
  }

  @Get("referral/:id")
  async getReferralHistory(@Param("id") id: string) {
    return await this.customerProfileService.getReferralHistory(id);
  }

  @Post("refer-by")
  async referBy(@Body() dto: ReferByDto) {
    return await this.customerProfileService.UpdateReferralInfo(dto);
  }
}
