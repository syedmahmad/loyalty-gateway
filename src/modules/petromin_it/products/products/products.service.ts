/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import { GetProductServicesDto } from "../dto/product.dto";

@Injectable()
export class ProductsService {
  async getProducts(filters: GetProductServicesDto) {
    const apiUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/product/list`;
    const authKey = process.env.DRAGON_WORKSHOPS_AUTH_KEY;

    try {
      const response = await axios.post(apiUrl, filters, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const products = data.products || [];
      const filteredData = products.map((product) => {
        return {
          id: product?.id || null,
          sku: product?.sku || null,
          code: product?.code || null,
          price: product?.price || null,
          name: product?.locale?.name || null,
          description: product.locale?.description || null,
          image: product?.image || null
        };
      });

      return {
        success: true,
        message: "Success",
        result: filteredData,
        total: data?.total,
        page: data?.page,
        limit: data?.limit,
      };
    } catch (error: any) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching products:",
          data?.message ?? error.message
        );

        throw new HttpException(
          data?.message || "Error fetching products",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching products",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
