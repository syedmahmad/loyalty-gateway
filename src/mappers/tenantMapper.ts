/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// import { ITenantMapper } from './tenant-mapper.interface';

import { TENANT } from "src/config/constants";

export class TenantMapper {
  constructor(private tenant: string) {}

  createUser(payload: any): any {
    switch (this.tenant) {
      case TENANT.DKM:
        return {
          name: payload.full_name,
          email: payload.email_address,
        };
      case TENANT.NATC:
        return {
          userName: payload.username,
          mailId: payload.email,
        };
      default:
        return { ...payload };
    }
  }

  createCoupon(payload: any): any {
    switch (this.tenant) {
      case TENANT.DKM:
        return {
          name: payload.full_name,
          email: payload.email_address,
        };
      case TENANT.NATC:
        return {
          userName: payload.username,
          mailId: payload.email,
        };
      default:
        return { ...payload };
      // throw new Error(`Unknown tenant: ${this.tenant}`);
    }
  }

  editCoupon(payload: any): any {
    switch (this.tenant) {
      case TENANT.DKM:
        return { ...payload };
      case TENANT.NATC:
        return {
          couponId: payload.id,
          updatedFields: payload.changes,
        };
      default:
        return { ...payload };
      // throw new Error(`Unknown tenant: ${this.tenant}`);
    }
  }

  createTier(payload: any): any {
    switch (this.tenant) {
      case TENANT.DKM:
        return {
          name: payload.tier_name,
          min_points: payload.points,
          benefits: payload.description,
          business_unit_id: payload.bu_id,
          tenant_id: payload.tenant_id,
          created_by: payload.created_by,
          updated_by: payload.updated_by,
        };
      case TENANT.NATC:
        return {
          name: payload.name,
          min_points: payload.min_points,
          benefits: payload.benefits,
          business_unit_id: payload.business_unit_id,
          tenant_id: payload.tenant_id,
          created_by: payload.created_by,
          updated_by: payload.updated_by,
        };
      default:
        return { ...payload };
    }
  }

  createCustomer(payload: any): any {
    switch (this.tenant) {
      case TENANT.DKM:
        return {
          name: payload.full_name,
          email: payload.email_address,
        };
      case TENANT.NATC:
        return { ...payload };
      default:
        return { ...payload };
      // throw new Error(`Unknown tenant: ${this.tenant}`);
    }
  }
}
