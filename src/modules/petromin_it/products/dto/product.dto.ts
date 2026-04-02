import { Type } from "class-transformer";
import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

export class GetProductServicesDto {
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
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  subCategoryId?: string;

  @IsOptional()
  @IsString()
  asset?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isTrending?: boolean;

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

export class GetSingleProductDto {
  @IsOptional()
  @IsString()
  langCode?: string;
}
