import { Type } from "class-transformer";
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
} from "class-validator";

export class CreateLeadDto {
  @IsOptional()
  @IsString()
  @Length(7, 7)
  leadIdentifier: string;

  @IsOptional()
  @IsString()
  customerId?: string;

  @IsOptional()
  @IsString()
  formData?: string;

  @IsOptional()
  @IsString()
  leadStatusId?: string;

  @IsOptional()
  @IsString()
  assignedUserId?: string;

  @IsNotEmpty()
  @IsString()
  leadEvent: string;

  @IsOptional()
  @IsString()
  category?: string;

  @Type(() => Number)
  @IsInt()
  leadTypeId: number;

  @IsOptional()
  @IsString()
  pageType?: string;

  @IsOptional()
  @IsString()
  typeId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  verified?: number;

  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phoneCode?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  cityId?: string;

  @IsOptional()
  @IsString()
  leadSource?: string;
}
