import { IsString, IsOptional, IsObject } from "class-validator";

export class EarnLoyaltyDto {
  @IsString()
  customer_id: string;

  @IsString()
  event: string;

  @IsOptional()
  @IsObject()
  metadata?: {
    Productitems: {
      totalamount?: string;
      products: [
        {
          store_id?: string;
          product_type?: string;
          productcode?: string;
          quantity?: string;
          amount?: number;
          unitprice?: string;
          unit?: string;
          [key: string]: any;
        },
      ];
    };
  };
}
