/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from "@nestjs/common";
import axiosClient from "src/common/axios-client";

@Injectable()
export class CustomerService {
  async scanQr(req: any, uuid: number) {
    try {
      const response = await axiosClient.get(`/customers/single/${uuid}`, {
        headers: {
          "x-bu-key": req.headers["x-bu-key"],
          "x-tenant-id": req.headers["x-tenant-id"],
        },
      });
      return response.data;
    } catch (error: any) {
      console.error(
        "Error fetching customer info:",
        error?.response?.data || error.message
      );

      throw new Error(
        error?.response?.data?.message || "Failed to fetch customer info"
      );
    }
  }

  async syncCustomer(req, dto) {
    try {
      const response = await axiosClient.post(`/customers`, dto, {
        headers: {
          "x-bu-key": req.headers["x-bu-key"],
          "x-tenant-id": req.headers["x-tenant-id"],
        },
      });
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while sync customer:",
        error?.response?.data || error.message
      );
      throw new Error(
        error?.response?.data?.message || "Failed to sync customer"
      );
    }
  }
}
