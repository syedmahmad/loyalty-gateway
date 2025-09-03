import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import {
  GetOtpDto,
  VerifyOtpDto,
} from "src/modules/petromin_it/auth/dto/auth.dto";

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
}
