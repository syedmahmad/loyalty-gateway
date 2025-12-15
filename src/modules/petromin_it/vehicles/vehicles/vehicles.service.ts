/* eslint-disable @typescript-eslint/no-unsafe-member-access */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { HttpException, Injectable } from "@nestjs/common";
import axios from "axios";

@Injectable()
export class VehiclesService {
  constructor() {}

  async getCustomerVehicle(customerId, tenantId, bUId) {
    try {
      const response = await axios.get(`/vehicles/${customerId}`, {
        headers: {
          "x-tenant-id": tenantId,
          "x-business-unit-id": bUId,
        },
      });
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data || "Failed to fetch customers vehicle",
        error.response?.status || 500,
      );
    }
  }

  async addCustomerVehicle(tenantId, bUId, body) {
    try {
      const response = await axios.post(`/vehicles/manage`, body, {
        headers: {
          "x-tenant-id": tenantId,
          "x-business-unit-id": bUId,
        },
      });
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while adding customers vehicles:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message: errResponse?.message || "Failed to add customers vehicle",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async addCustomerVehicleImages(tenantId, bUId, body) {
    try {
      const response = await axios.post(`/vehicles/upload/images`, body, {
        headers: {
          "x-tenant-id": tenantId,
          "x-business-unit-id": bUId,
        },
      });
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while adding customers vehicles:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message: errResponse?.message || "Failed to add customers vehicle",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async addServiceFeedback(body) {
    try {
      await axios.post(
        `${process.env.DRAGON_WORKSHOPS_URL}/feedback`,
        {
          ...body,
          entity_type: "workshop",
        },
        {
          headers: {
            "auth-key": process.env.DRAGON_WORKSHOPS_AUTH_KEY,
            "Content-Type": "application/json",
          },
        },
      );

      return {
        success: true,
        message: "feedback added successfully",
      };
    } catch (error: any) {
      console.error(
        "Error while adding feedback:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message: errResponse?.message || "Failed to add customers vehicle",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async getServiceList(tenantId, bUId, customer_id, plateNo) {
    try {
      const response = await axios.post(
        `/vehicles/service-list`,
        {
          customer_id,
          plateNo,
        },
        {
          headers: {
            "x-tenant-id": tenantId,
            "x-business-unit-id": bUId,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while fetching vehicle service list:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message:
            errResponse?.message || "Failed to fetch vehicle service list",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async selfListing(tenantId, bUId, body) {
    try {
      const response = await axios.post(
        `/vehicles/self-listing`,
        {
          ...body,
        },
        {
          headers: {
            "x-tenant-id": tenantId,
            "x-business-unit-id": bUId,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while fetching vehicle service list:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message:
            errResponse?.message || "Failed to fetch vehicle service list",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async handleGogoWebhook(tenantId, bUId, body) {
    try {
      const response = await axios.post(
        `/vehicles/self-listing-webhook`,
        body,
        {
          headers: {
            "x-tenant-id": tenantId,
            "x-business-unit-id": bUId,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      // If error.response exists, it's an error from backend (e.g., BadRequestException, etc)
      if (error.response) {
        // Axios throws for non-2xx, so just throw what backend sends to us directly to caller
        throw new HttpException(
          error.response.data?.message ||
            "Failed to handle self listing webhook",
          error.response.status || 500,
        );
      }
      // If it's another error (network, etc)
      throw new HttpException("Failed to handle self listing webhook", 500);
    }
  }

  async markSold(tenantId, bUId, body) {
    try {
      const response = await axios.patch(
        `/vehicles/mark-sold`,
        {
          ...body,
        },
        {
          headers: {
            "x-tenant-id": tenantId,
            "x-business-unit-id": bUId,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while fetching vehicle service list:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message:
            errResponse?.message || "Failed to fetch vehicle service list",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async updateVehicleDetailsOnGogoMotor(tenantId, bUId, body) {
    try {
      const response = await axios.patch(
        `/vehicles/update-self-listing-details`,
        {
          ...body,
        },
        {
          headers: {
            "x-tenant-id": tenantId,
            "x-business-unit-id": bUId,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while fetching vehicle service list:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message:
            errResponse?.message || "Failed to fetch vehicle service list",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async removeVehicleFromGogoMotor(tenantId, bUId, body) {
    try {
      const response = await axios.patch(
        `/vehicles/delete-self-listing`,
        {
          ...body,
        },
        {
          headers: {
            "x-tenant-id": tenantId,
            "x-business-unit-id": bUId,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while fetching vehicle service list:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message:
            errResponse?.message || "Failed to fetch vehicle service list",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async getLastFeedback(tenantId, bUId, customerId) {
    try {
      const response = await axios.get(
        `/vehicles/get-last-service-feedback/${customerId}`,
        {
          headers: {
            "x-tenant-id": tenantId,
            "x-business-unit-id": bUId,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while fetching last vehicle service feedback:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message:
            errResponse?.message ||
            "Failed to fetch last vehicle service feedback",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }

  async deleteCustomerVehicle(tenantId, bUId, body: any) {
    const { customer_id, plate_no } = body;
    try {
      const response = await axios.post(
        `/vehicles/${plate_no}/${customer_id}`,
        body,
        {
          headers: {
            "x-tenant-id": tenantId,
            "x-business-unit-id": bUId,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error while deleting customers vehicle:",
        error?.response?.data || error.message,
      );

      const errResponse = error?.response?.data;
      throw new HttpException(
        {
          success: false,
          message: errResponse?.message || "Failed to delete customers vehicle",
          error: errResponse?.error || "Request Error",
          statusCode: errResponse?.statusCode || 500,
        },
        errResponse?.statusCode || 500,
      );
    }
  }
}
