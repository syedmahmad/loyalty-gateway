/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from "@nestjs/common";
import axios, { AxiosError } from "axios";
import { GetProductServicesDto } from "../dto/product.dto";
import { PLACEHOLDERIMAGE } from "src/config/constants";

@Injectable()
export class ProductsService {
  async getProducts(filters: GetProductServicesDto) {
    const apiUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/product/list`;
    const authKey = process.env.DRAGON_AUTH_KEY;
    const imageBaseUrl = process.env.DRAGON_BUCKET_BASE_URL;

    const payloadObj = {
      ...filters,
      isTrending: filters?.isTrending ? 1 : 0,
      visibleOnApp: true,
    };

    if (filters?.visibleOnWeb !== undefined) {
      payloadObj["visibleOnWeb"] = filters?.visibleOnWeb ? true : false;
      delete payloadObj.visibleOnWeb;
      // delete default visibleOnApp value
      delete payloadObj.visibleOnApp;
    }

    if (filters?.visibleOnGms !== undefined) {
      payloadObj["visibleOnGms"] = filters?.visibleOnGms ? true : false;
      delete payloadObj.visibleOnGms;
      // delete default visibleOnApp value
      delete payloadObj.visibleOnApp;
    }

    try {
      const response = await axios.post(apiUrl, payloadObj, {
        headers: {
          "auth-key": authKey,
        },
      });

      const data = response?.data ?? {};
      const products = data.products || [];
      const filteredData = products.map((product) => {
        const images = (product.images || []).map((singleImage) => ({
          url: singleImage.url,
          imageRole: singleImage.imageRole,
        }));

        let selectedImage =
          images.find((img) => img.imageRole === "COVER")?.url ||
          images[0]?.url ||
          PLACEHOLDERIMAGE.PRODUCT;

        const imagePath = selectedImage;
        selectedImage = `${imageBaseUrl}${selectedImage}`;

        return {
          id: product?.id || null,
          sku: product?.sku || null,
          code: product?.code || null,
          price: product?.price || null,
          name: product?.locale?.name || null,
          description: product.locale?.description || null,
          image: selectedImage,
          isTrending: product?.isTrending || 0,
          name_en: product?.slug || null,
          imagePath: imagePath,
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
      console.log("///////////////////error", error);
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching products:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching products",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching products",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getSingleProduct(id, filters) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/product/${id}`;
    const authKey = process.env.DRAGON_AUTH_KEY;
    const imageBaseUrl = process.env.DRAGON_BUCKET_BASE_URL;

    try {
      const response = await axios.get(baseUrl, {
        headers: {
          "auth-key": authKey,
          "accept-language": filters.langCode || "en",
        },
      });

      const data = response?.data ?? {};
      const product = data.product || [];

      if (!product || product.length === 0) {
        throw new NotFoundException({
          message: "Product not found",
          error: "Not Found",
          statusCode: HttpStatus.NOT_FOUND,
        });
      }

      const images = (
        product?.images?.length
          ? product.images
          : [{ url: PLACEHOLDERIMAGE.PRODUCT }]
      ).map((singleImage: { url?: string }) => {
        const finalPath = singleImage?.url || PLACEHOLDERIMAGE.PRODUCT;
        return {
          url: `${imageBaseUrl}${finalPath}`,
          imagePath: finalPath,
        };
      });

      const serviceArr =
        product?.serviceProducts &&
        product?.serviceProducts?.map((singleService: any) => {
          const imagePath =
            singleService?.service?.images?.[0]?.url ||
            PLACEHOLDERIMAGE.PACKAGE;
          return {
            id: singleService?.service?.id || null,
            label: singleService?.service?.locale?.name || null,
            image: `${imageBaseUrl}${imagePath}`,
            imagePath: imagePath,
          };
        });

      const filteredData = {
        id: product?.id || null,
        name: product?.locale?.name || null,
        description: product?.locale?.description || null,
        price: {
          actual: product?.price || null,
          original: product?.price || null,
        },
        images,
        servicesIncluded: serviceArr,
        product_benefit: [],
      };
      return {
        success: true,
        message: "Success",
        result: filteredData,
      };
    } catch (error: any) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching product:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching product ",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching product",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
