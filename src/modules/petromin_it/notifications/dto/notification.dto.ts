import { IsNotEmpty, IsString, IsOptional } from "class-validator";

export class RegisterToken {
  @IsNotEmpty()
  @IsString()
  token: string;

  @IsNotEmpty()
  @IsString()
  customer_id: string;

  @IsOptional()
  @IsString()
  platform?: string; // 'ios' or 'android'
}

export class SendNotification {
  @IsNotEmpty()
  @IsString()
  customer_id: string;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  body: string;
}
