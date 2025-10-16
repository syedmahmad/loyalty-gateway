import { Type } from "class-transformer";
import {
  IsString,
  IsEmail,
  IsDateString,
  IsIn,
  IsOptional,
  IsNotEmpty,
  Matches,
  ArrayNotEmpty,
  ValidateNested,
} from "class-validator";

export class CreateCustomerDto {
  @IsString()
  @IsOptional()
  external_customer_id?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @Matches(/^(\+9665\d{8}|\+923\d{9}|\+91\d{10})$/, {
    message:
      "Phone must be a valid number from Saudi (+9665XXXXXXXX), Pakistan (+923XXXXXXXXX), or India (+91XXXXXXXXXX)",
  })
  phone: string;

  @IsIn(["male", "female", "other"]) // customize as needed
  @IsOptional()
  gender?: string;

  @IsDateString()
  @IsOptional()
  DOB?: Date;

  @IsIn([0, 1])
  @IsOptional()
  status?: 0 | 1;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  image_url?: string;

  @IsString()
  @IsOptional()
  address?: string;
}

export class BulkCreateCustomerDto {
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateCustomerDto)
  customers: CreateCustomerDto[];
}
