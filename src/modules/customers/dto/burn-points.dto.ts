import { IsNumber, IsPositive, IsString, IsUUID } from "class-validator";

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
