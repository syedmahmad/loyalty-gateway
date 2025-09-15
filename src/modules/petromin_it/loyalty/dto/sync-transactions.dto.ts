import { Type } from "class-transformer";
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  ValidateNested,
  IsObject,
  IsDate,
} from "class-validator";

// ------------------ Free Item ------------------
export class InvoiceServiceItemFreeDto {
  @IsString()
  id: string;

  @IsString()
  InvoiceServiceID: string;

  @IsObject()
  Item: {
    id: string;
    ItemCode: string;
    ItemPartNo: string;
    OracleRefNumber: string;
    ItemName: string;
    ItemGroupName: string;
    ManufacturerName: string;
    ItemCost: string;
  };

  @IsString()
  ItemQuantity: string;

  @IsString()
  ItemCost: string;
}

// ------------------ Invoice Service ------------------
export class InvoiceServiceDto {
  @IsString()
  id: string;

  @IsString()
  InvoiceID: string;

  @IsOptional()
  InvoiceServicePackageID?: string;

  @IsObject()
  Service: {
    id: string;
    ServiceGroupName: string;
    ServiceName: string;
  };

  @IsString()
  ServicePrice: string;

  @IsArray()
  Items: any[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceServiceItemFreeDto)
  FreeItems: InvoiceServiceItemFreeDto[];
}

// ------------------ Service Pack ------------------
export class InvoiceServicePackageDto {
  @IsString()
  id: string;

  @IsObject()
  ServicePackage: {
    id: string;
    ServicePackageTypeName: string;
    ServicePackageName: string;
  };

  @IsString()
  BeforeDiscountAmount: string;

  @IsString()
  TotalAmount: string;
}

// ------------------ Invoice ------------------
export class JobcardInvoiceDto {
  @IsString()
  id: string;

  @IsString()
  jobcard_id: string;

  @IsString()
  invoice_no: string;

  @IsString()
  total_amount: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceServiceDto)
  jobcard_invoice_items: InvoiceServiceDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceServicePackageDto)
  ServicePack: InvoiceServicePackageDto[];
}

// ------------------ Jobcard ------------------
export class JobcardDto {
  @IsString()
  id: string;

  @IsString()
  vehicle_id: string;

  @IsString()
  odometer_reading: string;

  @IsString()
  status: string;

  @IsString()
  workshop_id: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => JobcardInvoiceDto)
  jobcard_invoices?: JobcardInvoiceDto;
}

// ------------------ Vehicle ------------------
export class VehicleDto {
  @IsString()
  id: string;

  @IsString()
  vehicle_number: string;

  @IsOptional()
  @IsString()
  vin_number?: string;

  @IsObject()
  vehicle_brand_id: {
    id: string;
    name: string;
  };

  @IsObject()
  vehicle_variant_id: {
    id: string;
    name: string;
  };

  @IsString()
  year_of_manufacture: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JobcardDto)
  jobcards: JobcardDto[];
}

// ------------------ Customer ------------------
export class CustomerDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsString()
  type: string;

  @IsString()
  phone_number: string;

  @IsString()
  status: string;

  @IsString()
  country: string;

  @IsOptional()
  @IsString()
  dob?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  created_at?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  updated_at?: Date;

  @IsOptional()
  @IsString()
  email?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VehicleDto)
  vehicles: VehicleDto[];
}

// ------------------ Workshop ------------------
export class WorkshopDto {
  @IsString()
  id: string;

  @IsString()
  shop_type: string;

  @IsString()
  shop_name: string;

  @IsString()
  region: string;

  @IsString()
  city: string;
}

// ------------------ Root DTO ------------------
export class SyncTransactionsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomerDto)
  customers: CustomerDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkshopDto)
  workshops: WorkshopDto[];
}
