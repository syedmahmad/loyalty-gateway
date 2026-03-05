/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import axios from "axios";
import * as fs from "fs";
import * as FormData from "form-data";
import { TiersService } from "src/modules/petromin_it/tiers/tiers/tiers.service";
import { DataSource } from "typeorm";
import { BurnWithCampaignDto } from "../dto/burn-points.dto";
import { CustomerDto, CustomerRewardHistoryDto } from "../dto/customer.dto";

@Injectable()
export class CustomerService {
  constructor(
    private readonly tierService: TiersService,
    private readonly dataSource: DataSource
  ) {}

  async getCustomer(uuid: string) {
    try {
      const res = await axios.get(
        `${process.env.API_BASE_URL}/customers/${uuid}/profile/dragon`,
      );
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "customer fetch failed",
        error.response?.status || 500,
      );
    }
  }

  async getCustomerPEInvoices(filters: any) {
    try {
      const res = await axios.post(
        `${process.env.API_BASE_URL}/resty-invoices`,
        filters,
      );
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "failed to fetch invoices.",
        error.response?.status || 500,
      );
    }
  }

  async scanQr(req: any, uuid: string) {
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
        ...(item.qr_code_url
          ? { qr_code_url: `${baseUrl}${item.qr_code_url}` }
          : {}),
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

  async customerInfo(req: any, bodyPayload: CustomerDto) {
    try {
      const response = await axios.post(
        `/customers/info`,
        { ...bodyPayload },
        {
          headers: {
            "x-business-unit-id": req.headers["x-business-unit-id"],
            "x-tenant-id": req.headers["x-tenant-id"],
          },
        }
      );
      return response.data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to get customer info";

      throw new BadRequestException(error?.response?.data || message);
    }
  }

  async uploadProfileImage(req: any, customerId, file: any) {
    try {
      const formData = new FormData();
      formData.append("file", file.buffer, file.originalname);

      const response = await axios.post(
        `/customers/upload-profile-image/${customerId}`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
        }
      );
      return response.data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "Failed to upload customer profile image";

      throw new BadRequestException(error?.response?.data || message);
    }
  }

  async getRewardHistory(body: CustomerRewardHistoryDto) {
    try {
      const res = await axios.post(
        `${process.env.API_BASE_URL}/customers/reward-history`,
        body,
      );
      return res.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data || "Failed to fetch reward history",
        error.response?.status || 500,
      );
    }
  }

  async uploadVehicleImage(customerId, files: any) {
    try {
      const formData = new FormData();

      files.forEach((file) => {
        formData.append("files", file.buffer, {
          filename: file.originalname,
          contentType: file.mimetype,
        });
      });

      const response = await axios.post(
        `/customers/upload-vehicle-image/${customerId}`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
        }
      );
      return response.data;
    } catch (error: any) {
      console.log("error?.response?.data?.message::", error);
      const message =
        error?.response?.data?.message || "Failed to upload vechicle image";

      throw new BadRequestException(error?.response?.data || message);
    }
  }
}
