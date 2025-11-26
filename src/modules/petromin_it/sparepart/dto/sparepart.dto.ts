import { IsNumber, IsOptional, IsString } from "class-validator";

export class GetManufacturerDto {
  @IsOptional()
  @IsString()
  langCode?: string;

  @IsOptional()
  @IsNumber()
  limit?: number;
}
