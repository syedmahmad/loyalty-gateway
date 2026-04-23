/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
  NotFoundException,
} from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { BusinessUnitService } from "src/modules/business_unit/business_unit/business_unit.service";

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly service: BusinessUnitService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantUuId = req.headers["x-tenant-id"];
      const businessUnitUuId = req.headers["x-business-unit-id"];

      if (!tenantUuId && !businessUnitUuId) {
        throw new UnauthorizedException("header is missing");
      }

      let bu;
      try {
        bu = await this.service.getSingleBusinessUnit(businessUnitUuId);
      } catch (error: any) {
        const statusCode = error?.response?.status;
        const message = error?.response?.data?.message || error?.message;
        if (statusCode === 404 || /not found/i.test(String(message))) {
          throw new NotFoundException("Business unit not found");
        }
        throw error;
      }
      if (!bu) {
        throw new UnauthorizedException("Business unit not found");
      }
      if (bu.tenant_uuid !== tenantUuId) {
        throw new UnauthorizedException(
          "Business unit is not linked to this tenant.",
        );
      }

      if (req?.body?.customer_id && tenantUuId) {
        try {
          const isValidateCustomerTenant =
            await this.service.validateCustomerTenant(
              req?.body?.customer_id,
              bu?.tenant_id,
            );

          if (!isValidateCustomerTenant) {
            throw new UnauthorizedException(
              "Customer does not belong to the specified tenant.",
            );
          }
        } catch (error: any) {
          const statusCode = error?.response?.status;
          const message = error?.response?.data?.message || error?.message;
          if (
            statusCode === 404 ||
            /customer not found/i.test(String(message))
          ) {
            throw new NotFoundException("Customer not found");
          }
          throw error;
        }
      }

      req["tenant"] = bu?.tenant_name;
      // need to extract actual ids to use in the service layer.
      req["tenant_id"] = bu?.tenant_id;
      req["BU_id"] = bu?.id;
      next();
    } catch (error: any) {
      if (!req.originalUrl.startsWith("/v1/")) {
        throw error;
      }

      const status =
        typeof error.getStatus === "function" ? error.getStatus() : 401;
      const message: string = error.message || "An error occurred";
      res.status(status).json({
        success: false,
        message,
        result: null,
        errors: [message],
      });
    }
  }
}
