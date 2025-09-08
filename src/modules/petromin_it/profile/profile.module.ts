import { Module } from "@nestjs/common";
import { CustomerProfileController } from "./profile/profile.controller";
import { CustomerProfileService } from "./profile/profile.service";
import { OciService } from "src/modules/oci/oci.service";

@Module({
  controllers: [CustomerProfileController],
  providers: [CustomerProfileService, OciService],
})
export class CustomerProfileModule {}
