import { IsString, IsOptional, IsObject } from "class-validator";

export class BurnLoyaltyDto {
  @IsString()
  customer_id: string;

  @IsString()
  @IsOptional()
  event?: string;

  @IsOptional()
  @IsObject()
  metadata?: {
    productitems: {
      totalamount?: string;
      products: Array<{
        store_id?: string;
        name?: string;
        productcode?: string;
        quantity?: string;
        amount?: number;
        unitprice?: string;
        unit?: string;
        [key: string]: any;
      }>;
    };
  };

  // @IsOptional()
  // @IsObject()
  // metadata?: {
  //   station_id?: string;
  //   fuel_type?: string;
  //   quantity?: string | number;
  //   amount?: number;
  //   [key: string]: any;
  // };
}
