/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { BusinessUnitService } from "src/modules/business_unit/business_unit/business_unit.service";

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly service: BusinessUnitService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const tenantUuId = req.headers["x-tenant-id"];
    const businessUnitUuId = req.headers["x-business-unit-id"];
    console.log("tenantUuId", tenantUuId, "businessUnitUuId", businessUnitUuId);

    if (!tenantUuId && !businessUnitUuId) {
      throw new UnauthorizedException("header is missing");
    }

    const bu = await this.service.getSingleBusinessUnit(businessUnitUuId);
    if (!bu) {
      throw new UnauthorizedException("Business unit not found");
    }
    if (bu.tenant_uuid !== tenantUuId) {
      throw new UnauthorizedException(
        "Business unit is not linked to this tenant."
      );
    }

    if (req?.body?.customer_id && tenantUuId) {
      const isValidateCustomerTenant =
        await this.service.validateCustomerTenant(
          req?.body?.customer_id,
          bu?.tenant_id
        );

      if (!isValidateCustomerTenant) {
        throw new UnauthorizedException(
          "Customer does not belong to the specified tenant."
        );
      }
    }

    req["tenant"] = bu?.tenant_name;
    // need to extract actual ids to use in the service layer.
    req["tenant_id"] = bu?.tenant_id;
    req["BU_id"] = bu?.id;
    next();
  }
}
