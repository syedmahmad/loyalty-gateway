/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { TiersService } from './tiers.service';
import { Request } from 'express';
import { TenantMapper } from 'src/mappers/tenantMapper';

@Controller('tiers')
export class TiersController {
  constructor(private readonly tiersService: TiersService) {}

  @Post()
  async createTier(@Req() req: Request, @Body() body: any) {
    const tenant: string = req['tenant'];
    const token = req.headers?.authorization?.replace(/^Bearer\s+/i, '');
    console.log('tenant :::', tenant);
    console.log('token :::', token);
    console.log('body :::', body);

    const mapper = new TenantMapper(tenant);
    const mappedPayload = mapper.createTier(body);
    const response = await this.tiersService.createTier(mappedPayload, token);
    return response;
  }

  @Get(':client_id')
  async findAll(
    @Req() req: Request,
    @Param('client_id') client_id: number,
    @Query('name') name?: string,
  ) {
    return this.tiersService.findAll(client_id, name ?? '');
  }
}
