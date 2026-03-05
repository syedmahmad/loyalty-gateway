/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { CustomerService } from "./customer.service";
import { BulkCreateCustomerDto } from "../dto/create-customer.dto";
import { TenantMapper } from "src/mappers/tenantMapper";
import { BurnPointsDto, BurnWithCampaignDto } from "../dto/burn-points.dto";
import { EarnPointsDto } from "../dto/earn-points.dto";
import { CustomerDto, CustomerRewardHistoryDto } from "../dto/customer.dto";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import * as jwt from "jsonwebtoken";
import { CrossSystemAccessible } from "src/decorators/cross-system-accessible.decorator";

@Controller("customer")
export class CustomerController {
  constructor(private readonly service: CustomerService) {}

  @Get(":uuid")
  async getCustomer(@Req() req: Request, @Param("uuid") uuid: string) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];

    const decoded: any = jwt.decode(token);
    // Check both lowercase and capitalized property variants
    const name = decoded?.name || decoded?.Name;
    const iss = decoded?.iss || decoded?.Iss;
    if (!decoded || !(name === "Dragon" && iss === "Loyalty")) {
      throw new UnauthorizedException(
        `Invalid token in payload: ${JSON.stringify(decoded)}`,
      );
    }
    return await this.service.getCustomer(uuid);
  }

  // Petromin Express
  @Post("/PE/invoices")
  async getCustomerPEInvoices(@Req() req: Request, @Body() filters: any) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const token = authHeader.split(" ")[1];

    const decoded: any = jwt.decode(token);
    // Check both lowercase and capitalized property variants
    const name = decoded?.name || decoded?.Name;
    const iss = decoded?.iss || decoded?.Iss;
    if (!decoded || !(name === "Dragon" && iss === "Loyalty")) {
      throw new UnauthorizedException(
        `Invalid token in payload: ${JSON.stringify(decoded)}`,
      );
    }
    return await this.service.getCustomerPEInvoices(filters);
  }

  @Get("/scan-qr/:uuid")
  async scanQr(@Req() req: Request, @Param("uuid") uuid: string) {
    return await this.service.scanQr(req, uuid);
  }

  @Post("/sync")
  async syc(@Req() req: Request, @Body() dto: BulkCreateCustomerDto) {
    if (dto.customers.length > 200) {
      throw new BadRequestException(
        "A maximum of 200 records can be synced at one time. Please reduce the number of records and try again.",
      );
    }
    const tenant: string = req["tenant"];
    const mapper = new TenantMapper(tenant);
    const mappedPayload = mapper.createCustomer(dto);
    return this.service.syncCustomer(req, mappedPayload);
  }

  @Post("earn")
  async earnPoints(@Req() req: Request, @Body() body: EarnPointsDto) {
    return this.service.earnPoints(body);
  }

  @Post("burn")
  async burnPoints(@Body() body: BurnPointsDto) {
    return this.service.burnPoints(body);
  }

  @Post("/burn/with-campaign")
  async burnPointsWithCampaign(@Body() body: BurnWithCampaignDto) {
    return await this.service.burnPointsWithCampaign(body);
  }

  @CrossSystemAccessible()
  @Post("reward-history")
  async getRewardHistory(@Body() dto: CustomerRewardHistoryDto) {
    return await this.service.getRewardHistory(dto);
  }

  @Post("")
  async customerInfo(@Req() req: Request, @Body() body: CustomerDto) {
    return await this.service.customerInfo(req, body);
  }

  @Post("/upload-profile-image/:customerId")
  @UseInterceptors(FileInterceptor("file"))
  async uploadProfileImage(
    @Req() req: Request,
    @Param("customerId") customerId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.service.uploadProfileImage(req, customerId, file);
  }

  @Post("/upload-vehicle-image/:customerId")
  @UseInterceptors(FilesInterceptor("files"))
  async uploadVehicleImage(
    @Param("customerId") customerId: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return await this.service.uploadVehicleImage(customerId, files);
  }
}
