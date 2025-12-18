import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  // ValidateNested,
} from "class-validator";
// import { Type } from "class-transformer";

class GogoImageDto {
  @IsString()
  url: string;

  @IsString()
  type: string;
}

export class GogoWebhookDto {
  @IsString()
  @IsNotEmpty()
  self_listed_id: string;

  @IsOptional()
  asking_price?: number;

  @IsOptional()
  listing_status?: string;

  @IsOptional()
  km?: number;

  @IsArray()
  // @ValidateNested({ each: true })
  // @Type(() => GogoImageDto)
  @IsOptional()
  images?: GogoImageDto[];
}
