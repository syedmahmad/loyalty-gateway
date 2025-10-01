import { IsOptional, IsString, Matches } from "class-validator";

export class CustomerIdParamDto {
  @IsString()
  customerId: string;

  @IsOptional()
  @IsString()
  @Matches(/^(en|ar)$/, {
    message: "language_code must be either 'en' or 'ar'",
  })
  language_code: "en" | "ar" = "en";
}
