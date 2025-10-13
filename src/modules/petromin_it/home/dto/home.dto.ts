import { IsString, IsNumber, IsArray, IsObject } from "class-validator";

/**
 * DTO for refer and earn section data
 */
export class ReferAndEarnDataDto {
  @IsNumber()
  points: number;
}

export class HeaderSectionDto {
  @IsString()
  id: string;

  @IsObject()
  customer: object;

  @IsObject()
  preferences: object;

  @IsArray()
  notifications: any;
}

/**
 * DTO for banner section
 */
export class BannerSectionDto {
  @IsString()
  id: string;

  @IsArray()
  items: any[];
}

/**
 * DTO for vehicle info section
 */
export class VehicleInfoSectionDto {
  @IsString()
  id: string;

  @IsArray()
  items: any[];
}

/**
 * DTO for protect car section
 */
export class ProtectCarSectionDto {
  @IsString()
  id: string;

  @IsArray()
  items: any[];
}

/**
 * DTO for coupons section
 */
export class CouponsSectionDto {
  @IsString()
  id: string;

  @IsArray()
  items: any[] | object;
}

/**
 * DTO for workshops section
 */
export class WorkshopsSectionDto {
  @IsString()
  id: string;

  @IsArray()
  items: any[];
}

/**
 * DTO for home page response
 */
export class HomePageResponseDto {
  @IsArray()
  sections: Array<
    | HeaderSectionDto
    | BannerSectionDto
    | VehicleInfoSectionDto
    | ProtectCarSectionDto
    | CouponsSectionDto
    | WorkshopsSectionDto
  >;
}
