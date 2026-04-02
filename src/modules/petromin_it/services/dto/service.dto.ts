import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class GetServicesPackageDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  langCode?: string;

  @IsOptional()
  @IsArray()
  @IsUUID("all", { each: true })
  serviceIds?: string[];

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  most_booked_services?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_recommended?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  visibleOnApp?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  visibleOnWeb?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  visibleOnGms?: boolean;
}

export class GetSinglePackageDto {
  @IsOptional()
  @IsString()
  langCode?: string;
}
