import { IsString } from "class-validator";

export class GetOtpDto {
  @IsString()
  mobileNumber: string;
}

export class VerifyOtpDto {
  @IsString()
  otp: string;
}
