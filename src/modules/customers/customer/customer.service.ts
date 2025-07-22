/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import axiosClient from "src/common/axios-client";

@Injectable()
export class CustomerService {
  async scanQr(req: any, uuid: number) {
    try {
      const response = await axiosClient.get(`/customers/single/${uuid}`, {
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
      const response = await axiosClient.post(`/customers`, mappedPayload, {
        headers: {
          "x-business-unit-id": req.headers["x-business-unit-id"],
          "x-tenant-id": req.headers["x-tenant-id"],
        },
      });
      return response.data;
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
}
