/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { BusinessUnitService } from 'src/modules/business_unit/business_unit/business_unit.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly service: BusinessUnitService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const tenantId = req.headers['tenant_id'];
    const businessUnitId = req.headers['business_unit_id'];

    if (!tenantId || !businessUnitId) {
      throw new UnauthorizedException('header is missing');
    }

    const bu = await this.service.getSingleBusinessUnit(
      businessUnitId,
      tenantId,
    );
    if (!bu) {
      throw new UnauthorizedException('Business unit not found');
    }
    req['tenant'] = bu?.tenant?.name;
    next();
  }
}
