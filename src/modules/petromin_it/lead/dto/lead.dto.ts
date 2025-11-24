import { IsNotEmpty, IsOptional, IsString, Length } from "class-validator";

export class CreateLeadDto {
  @IsOptional()
  @IsString()
  @Length(7, 7)
  leadIdentifier: string;

  @IsNotEmpty()
  @IsString()
  customerId: string;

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
}
