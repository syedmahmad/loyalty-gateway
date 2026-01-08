/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Body,
  Controller,
  Post,
  Req,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import {
  GetOtpDto,
  VerifyOtpDto,
  RegisterFromSpareitDto,
} from "src/modules/petromin_it/auth/dto/auth.dto";
import * as jwt from "jsonwebtoken";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("get-otp")
  async getOtp(@Body() body: GetOtpDto) {
    return this.authService.getOtp(body);
  }

  @Post("verify-otp")
  async verifyOtp(@Body() body: VerifyOtpDto) {
    return this.authService.verifyOtp(body);
  }

  @Post("select-profile")
  async selectProfile(
    @Body() body: { selected_customer: string; mobileNumber: string },
  ) {
    return await this.authService.selectProfile(
      body.selected_customer,
      body.mobileNumber,
    );
  }

  @Post("register-from-spareit")
  async registerFromPetromin(
    @Req() req: Request,
    @Body() body: RegisterFromSpareitDto,
  ): Promise<any> {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];

    const decoded: any = jwt.decode(token);
    if (!decoded || !decoded.name || decoded.name !== "Rusty") {
      throw new UnauthorizedException("Invalid token in payload");
    }
    return await this.authService.registerFromSpareit(body);
  }
}
