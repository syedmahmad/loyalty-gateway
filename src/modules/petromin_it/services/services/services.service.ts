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
import { GetServicesPackageDto } from "../dto/service.dto";
import { PLACEHOLDERIMAGE } from "src/config/constants";

@Injectable()
export class ServicesService {
  async getPackages(filters: GetServicesPackageDto) {
    const apiUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/package/list`;
    const authKey = process.env.DRAGON_AUTH_KEY;
    const imageBaseUrl = process.env.DRAGON_BUCKET_BASE_URL;

    const payloadObj = {
      ...filters,
      isMostBooked: filters?.most_booked_services ? 1 : 0,
      isRecommended: filters?.is_recommended ? 1 : 0,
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
      const packages = data.packages || [];
      const filteredData = packages.map((singlepackage) => {
        const images = (singlepackage.images || []).map((singleImage) => ({
          url: singleImage.url,
          imageRole: singleImage.imageRole,
        }));

        let selectedImage =
          images.find((img) => img.imageRole === "COVER")?.url ||
          images[0]?.url ||
          PLACEHOLDERIMAGE.PACKAGE;

        const imagePath = selectedImage;

        selectedImage = `${imageBaseUrl}${selectedImage}`;

        const services = singlepackage.services.map((singleService) => {
          const imagePath =
            singleService?.service?.image || PLACEHOLDERIMAGE.PACKAGE;

          return {
            id: singleService?.service?.id || null,
            basePrice: singleService?.service?.basePrice || null,
            totalPrice: singleService?.service?.totalPrice || null,
            labourCharges: singleService?.service?.labourCharges || null,
            estimatedMinutes: singleService?.service?.estimatedMinutes || null,
            image: `${imageBaseUrl}${imagePath}`,
            name: singleService?.service?.locale?.name || null,
            description: singleService?.service?.locale?.description || null,
            imagePath: imagePath,
          };
        });

        return {
          id: singlepackage?.id || null,
          totalPrice: singlepackage?.totalPrice || null,
          discount: singlepackage?.discount || null,
          name: singlepackage?.locale?.name || null,
          description: singlepackage.locale?.description || null,
          image: selectedImage,
          most_booked_services: singlepackage?.isMostBooked || 0,
          is_recommended: singlepackage?.isRecommended || 0,
          services,
          name_en: singlepackage?.slug || null,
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
      if (error instanceof AxiosError) {
        const data = error.response?.data as { message?: string };
        console.error(
          "Error fetching package:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching package",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching package",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getSinglePackage(id, filters) {
    const baseUrl = `${process.env.DRAGON_WORKSHOPS_URL}/fe/package/${id}`;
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
      const packageObj = data.package || [];

      if (!packageObj || packageObj.length === 0) {
        throw new NotFoundException({
          message: "Package not found",
          error: "Not Found",
          statusCode: HttpStatus.NOT_FOUND,
        });
      }

      const images =
        packageObj?.images?.length > 0
          ? packageObj.images.map(
              (singleImage: { id: string; url: string }) => {
                const imagePath = singleImage?.url || PLACEHOLDERIMAGE.PACKAGE;
                return {
                  url: `${imageBaseUrl}${imagePath}`,
                  imagePath: imagePath,
                };
              },
            )
          : [
              {
                url: `${imageBaseUrl}${PLACEHOLDERIMAGE.PACKAGE}`,
                imagePath: PLACEHOLDERIMAGE.PACKAGE,
              },
            ];

      const serviceArr =
        packageObj?.services &&
        packageObj?.services?.map((singleService: any) => {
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
        id: packageObj?.id || null,
        name: packageObj?.locale?.name || null,
        description: packageObj?.locale?.description || null,
        price: {
          actual: packageObj?.basePrice || null,
          original: packageObj?.totalPrice || null,
        },
        specifications: {
          warranty: packageObj?.warranty
            ? `${[
                packageObj.warranty.warrantyValue
                  ? `${packageObj.warranty.warrantyValue}`
                  : null,
                packageObj.warranty.warrantyUnit || null,
                "warranty",
              ]
                .filter(Boolean)
                .join(" ")}${
                packageObj.warranty.warrantyKm
                  ? ` or Every ${packageObj.warranty.warrantyKm}km`
                  : ""
              }`.trim()
            : null,
          packageDurationInMinutes: packageObj?.estimatedMinutes,
          packageInterval: packageObj?.recommendation
            ? `Every ${[
                packageObj.recommendation.recommendedAfterKm
                  ? `${packageObj.recommendation.recommendedAfterKm}km`
                  : null,
                packageObj.recommendation.recommendedAfterValue
                  ? `${packageObj.recommendation.recommendedAfterValue} ${packageObj.recommendation.recommendedAfterUnit || ""}`
                  : null,
              ]
                .filter(Boolean)
                .join(" ")}`
            : null,
          isCertifiedTechnicians: packageObj.isCertifiedTechnicians,
          isGenuineParts: packageObj.isGenuineParts,
        },
        images,
        servicesIncluded: serviceArr,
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
          "Error fetching package:",
          data?.message ?? error.message,
        );

        throw new HttpException(
          data?.message || "Error fetching package ",
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        "Unknown error occurred while fetching package",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
