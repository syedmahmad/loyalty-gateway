import { IsString } from "class-validator";

export class CustomerIdParamDto {
  @IsString()
  customerId: string;
}
