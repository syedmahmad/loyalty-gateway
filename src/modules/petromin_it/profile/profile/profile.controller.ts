/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// profile.controller.ts
import { Body, Controller, Get, Param, Put, Post } from "@nestjs/common";
import { CustomerProfileService } from "./profile.service";
import { RequestDeletionDto, UpdateProfileDto } from "../dto/profile.dto";
import { OciService } from "src/modules/oci/oci.service";

@Controller("customer/profile")
export class CustomerProfileController {
  constructor(
    private readonly customerProfileService: CustomerProfileService,
    private readonly ociService: OciService,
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
    let encryptedPhone: string | undefined;
    let encryptedEmail: string | undefined;

    try {
      if (body.phone) {
        encryptedPhone = (await this.ociService.encryptData(
          body.phone,
        )) as string;
      }

      if (body.email) {
        encryptedEmail = (await this.ociService.encryptData(
          body.email,
        )) as string;
      }
    } catch (err) {
      throw new Error(`Encryption failed: ${err.message}`);
    }

    return this.customerProfileService.updateProfile(uuid, {
      ...body,
      name: `${body.first_name ?? ""} ${body.last_name ?? ""}`.trim(),
      email: encryptedEmail ?? body.email,
      phone: encryptedPhone ?? body.phone,
    });
  }

  @Post(":uuid")
  deleteProfile(@Param("uuid") uuid: string, @Body() body: RequestDeletionDto) {
    return this.customerProfileService.deleteProfile(uuid, body);
  }
}
