import {
  IsString,
  IsUUID,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
  IsBoolean,
} from "class-validator";
import { Type } from "class-transformer";

export class ProductDto {
  @IsString()
  name: string;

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
  @IsString()
  variant: string;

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
  @IsNumber()
  cylinders: number;

  @IsOptional()
  @IsNumber()
  displacement_cc: number;

  @IsOptional()
  @IsString()
  fuel_type: string;

  @IsOptional()
  @IsString()
  body_type: string;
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
  invoice_no: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductDto)
  products: ProductDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VehicleDto)
  vehicle: VehicleDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceDto)
  services: ServiceDto[];

  @ValidateNested()
  @Type(() => ReferralDto)
  referral: ReferralDto;
}

export class CouponRedeemDto {
  @IsString()
  customer_id: string;

  @ValidateNested()
  @Type(() => MetadataDto)
  metadata: MetadataDto;
}
