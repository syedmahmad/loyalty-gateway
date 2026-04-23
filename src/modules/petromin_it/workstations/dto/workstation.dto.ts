import {
  IsOptional,
  IsString,
  IsNumber,
  IsUUID,
  IsArray,
  IsInt,
  IsEnum,
  IsBoolean,
} from "class-validator";
import { Type } from "class-transformer";

export class GetAllServicesDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  categoryIds?: string[];

  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  subCategoryIds?: string[];

  @IsOptional()
  @IsString()
  langCode?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  most_booked_services?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  visibleOnWeb?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  visibleOnApp?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  visibleOnGms?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_recommended?: boolean;
}
export class GetGoogleReviewsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  page: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  limit: number;

  @IsOptional()
  @IsString()
  rating?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  authorName?: string;

  @IsOptional()
  @IsString()
  workstationId?: string;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsEnum(["ASC", "DESC"])
  order?: "ASC" | "DESC";
}

export class GetWorkstationServicesDto {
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
  @IsArray()
  @Type(() => Number)
  status?: number[];

  @IsOptional()
  @IsString()
  langCode?: string;

  @IsOptional()
  @IsArray()
  @IsUUID("all", { each: true })
  serviceIds?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitude?: number;
}

export class GetWorkstationServicesV1Dto {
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
  @IsArray()
  @Type(() => Number)
  status?: number[];

  @IsOptional()
  @IsString()
  langCode?: string;

  @IsOptional()
  @IsArray()
  @IsUUID("all", { each: true })
  serviceIds?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  subCategoryId?: string;
}

export class GetSingleServiceDto {
  @IsOptional()
  @IsString()
  langCode?: string;
}
