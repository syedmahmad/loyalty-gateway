import { Type } from "class-transformer";
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from "class-validator";

enum OrderStatus {
  COMPLETED = "completed",
  PENDING = "pending",
  CANCELLED = "cancelled",
  REFUNDED = "refunded",
}

enum PaymentMethod {
  CREDIT_CARD = "credit_card",
  UPI = "upi",
  CASH = "cash",
}

enum OrderCategory {
  CATPER = "catper",
  OIL_CHANGE = "oil_change",
  ACCESSORIES = "accessories",
}

class OrderItemDto {
  @IsString()
  item_id?: string;

  @IsString()
  name?: string;

  @IsNumber()
  quantity?: number;

  @IsNumber()
  price?: number;
}

class OrderDto {
  @IsString()
  order_id: string;

  @IsNumber()
  amount: number;

  @IsNumber()
  subtotal?: number;

  @IsNumber()
  discount?: number;

  @IsNumber()
  final_amount?: number;

  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @IsEnum(PaymentMethod)
  payment_method?: PaymentMethod;

  @IsDateString()
  order_date?: string;

  @IsDateString()
  delivery_date?: string;

  @IsEnum(OrderCategory)
  category?: OrderCategory;

  @IsNumber()
  items_count?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items?: OrderItemDto[];

  @IsOptional()
  @IsString()
  customer_remarks?: string;
}

export class EarnPointsDto {
  @IsUUID()
  customer_id: string;

  @IsString()
  event_name: string;

  @IsString()
  campaign_type?: string;

  @ValidateNested()
  @Type(() => OrderDto)
  order?: OrderDto;
}
