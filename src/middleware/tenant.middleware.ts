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
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      throw new UnauthorizedException("Authorization header is missing");
    }

    if (!tenantUuId && !businessUnitUuId) {
      throw new UnauthorizedException("header is missing");
    }

    const bu = await this.service.getSingleBusinessUnit(businessUnitUuId);
    if (!bu) {
      throw new UnauthorizedException("Business unit not found");
    }
    if (bu.tenant_uuid !== tenantUuId) {
      throw new UnauthorizedException("Invalid tenant id");
    }

    req["tenant"] = bu?.tenant_name;
    next();
  }
}
