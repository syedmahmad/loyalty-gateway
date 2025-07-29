import {
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
} from "class-validator";

export class BurnPointsDto {
  @IsUUID()
  customer_id: string;

  @IsString()
  rule_name: string;

  @IsNumber()
  @IsPositive()
  total_amount: number;

  @IsNumber()
  @IsPositive()
  points_to_burn: number;
}

export class BurnWithCampaignDto {
  @IsNotEmpty()
  @IsString()
  customer_id: string; // UUID

  @IsNotEmpty()
  @IsString()
  campaign_name: string;

  @IsNotEmpty()
  @IsString()
  event_name: string;

  @IsNotEmpty()
  @IsNumber()
  total_amount: number;

  @IsNotEmpty()
  @IsNumber()
  points_to_burn: number;
}
