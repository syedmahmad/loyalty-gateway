import { IsString, IsNumberString, IsOptional, Matches } from "class-validator";

export class BurnTransactionDto {
  @IsString()
  customer_id: string;

  @IsString()
  @Matches(/^(\+9665\d{8}|\+92\d{10}|\+91\d{10})$/, {
    message:
      "Phone must be a valid number from Saudi (+9665XXXXXXXX), Pakistan (+92XXXXXXXXXX), or India (+91XXXXXXXXXX)",
  })
  customer_phone_number: string;

  @IsNumberString()
  transaction_amount: string;

  @IsString()
  from_app: string;

  @IsString()
  remarks: string;

  @IsOptional()
  @IsString()
  invoice_id?: string;
}
