import { IsNotEmpty, IsString, IsUUID, IsInt } from "class-validator";

export class CreateVehicleDto {
  @IsUUID()
  @IsNotEmpty()
  customer_id: string;

  @IsInt()
  @IsNotEmpty()
  make_id: number;

  @IsInt()
  @IsNotEmpty()
  model_id: number;

  @IsInt()
  @IsNotEmpty()
  model_year: number;

  @IsString()
  @IsNotEmpty()
  plate_no: string;

  @IsString()
  @IsNotEmpty()
  vin: string;
}
