/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import axios from "axios";
import { DataSource } from "typeorm";
import * as dayjs from "dayjs";
import { BurnWithCampaignDto } from "../dto/burn-points.dto";
import { TiersService } from "src/modules/tiers/tiers/tiers.service";

@Injectable()
export class CustomerService {
  constructor(
    private readonly tierService: TiersService,
    private readonly dataSource: DataSource
  ) {}

  async scanQr(req: any, uuid: number) {
    try {
      const response = await axios.get(`/customers/single/${uuid}`, {
        headers: {
          "x-business-unit-id": req.headers["x-business-unit-id"],
          "x-tenant-id": req.headers["x-tenant-id"],
        },
      });
      return response.data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to get customer info";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) {
        throw new BadRequestException(message);
      }

      throw new InternalServerErrorException(message);
    }
  }

  async syncCustomer(req, mappedPayload) {
    try {
      const response = await axios.post(`/customers`, mappedPayload, {
        headers: {
          "x-business-unit-id": req.headers["x-business-unit-id"],
          "x-tenant-id": req.headers["x-tenant-id"],
        },
      });

      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const updatedData = response?.data.map((item) => ({
        ...item,
        qr_code_url: `${baseUrl}${item.qr_code_url}`,
      }));

      return updatedData;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to sync customer";
      const status = error?.response?.status || 500;

      if (status >= 400 && status < 500) {
        throw new BadRequestException(message);
      }

      throw new InternalServerErrorException(message);
    }
  }

  async earnPoints(bodyPayload) {
    try {
      const response = await axios.post(`/customers/earn`, bodyPayload);
      return response.data;
    } catch (error: any) {
      return error.response.data;
    }
  }

  async burnPoints(bodyPayload) {
    try {
      const response = await axios.post("/campaigns/burn/points", bodyPayload, {
        headers: { "Content-Type": "application/json" },
      });

      return response.data;
    } catch (error) {
      const status = error.response?.status || 500;
      const message = error.response?.data || "Unexpected error from burn API";

      throw new HttpException(message, status);
    }
  }

  async burnPointsWithCampaign(bodyPayload: BurnWithCampaignDto) {
    try {
      const response = await axios.post("/campaigns/burn", bodyPayload, {
        headers: { "Content-Type": "application/json" },
      });

      return response.data;
    } catch (error) {
      const status = error.response?.status || 500;
      const message = error.response?.data || "Unexpected error from burn API";

      throw new HttpException(message, status);
    }
  }
    async myRewards(customerId, tenantId, BUId) {
    try {
      const response = await axios.post(
        `/customers/rewards`,
        { customerId, tenantId, BUId },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      return response.data;
    } catch (error) {
      const status = error.response?.status || 500;
      const message =
        error.response?.data || "Unexpected error from my rewards API";
      throw new HttpException(message, status);
    }
  }
}