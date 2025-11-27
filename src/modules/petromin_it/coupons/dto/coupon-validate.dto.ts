import {
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
  IsBoolean,
  ArrayNotEmpty,
} from "class-validator";
import { Type } from "class-transformer";

export class ProductDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsNumber()
  amount: number;
}

export class VehicleDto {
  @IsOptional()
  @IsString()
  make: string;

  @IsOptional()
  @IsString()
  model: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  variants?: string[];

  @IsOptional()
  @IsNumber()
  year: number;

  @IsOptional()
  @IsString()
  condition: string;

  @IsOptional()
  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  cylinder: any;

  @IsOptional()
  @IsNumber()
  displacement_cc: number;

  @IsOptional()
  @IsString()
  fuel_type: string;

  @IsOptional()
  @IsString()
  body_type: string;

  @IsOptional()
  @IsString()
  vehicle_type: string;
}

export class ServiceDto {
  @IsString()
  name: string;

  @IsString()
  value: string;
}

export class ReferralDto {
  @IsBoolean()
  referrerReward: boolean;

  @IsBoolean()
  firstPurchase: boolean;
}

export class MetadataDto {
  @IsString()
  coupon_code: string;

  @IsString()
  @IsOptional()
  invoice_no: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductDto)
  products: ProductDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VehicleDto)
  vehicle: VehicleDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceDto)
  services: ServiceDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => ReferralDto)
  referral: ReferralDto;
}

// export class CouponRedeemDto {
export class CouponValidateDto {
  @IsString()
  customer_id: string;

  @ValidateNested()
  @Type(() => MetadataDto)
  metadata: MetadataDto;
}
