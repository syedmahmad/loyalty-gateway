/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// import { ITenantMapper } from './tenant-mapper.interface';

export class TenantMapper {
  constructor(private tenant: string) {}

  createUser(payload: any): any {
    switch (this.tenant) {
      case "DKM":
        return {
          name: payload.full_name,
          email: payload.email_address,
        };
      case "NATC":
        return {
          userName: payload.username,
          mailId: payload.email,
        };
      default:
        throw new Error(`Unknown tenant: ${this.tenant}`);
    }
  }

  createCoupon(payload: any): any {
    switch (this.tenant) {
      case "DKM":
        return {
          name: payload.full_name,
          email: payload.email_address,
        };
      case "NATC":
        return {
          userName: payload.username,
          mailId: payload.email,
        };
      default:
        throw new Error(`Unknown tenant: ${this.tenant}`);
    }
  }

  editCoupon(payload: any): any {
    switch (this.tenant) {
      case "DKM":
        return { ...payload };
      case "NATC":
        return {
          couponId: payload.id,
          updatedFields: payload.changes,
        };
      default:
        throw new Error(`Unknown tenant: ${this.tenant}`);
    }
  }

  createTier(payload: any): any {
    switch (this.tenant) {
      case "DKM":
        return {
          name: payload.tier_name,
          min_points: payload.points,
          benefits: payload.description,
          business_unit_id: payload.bu_id,
          tenant_id: payload.tenant_id,
          created_by: payload.created_by,
          updated_by: payload.updated_by,
        };
      case "NATC":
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
        throw new Error(`Unknown tenant: ${this.tenant}`);
    }
  }

  createCustomer(payload: any): any {
    switch (this.tenant) {
      case "DKM":
        return {
          name: payload.full_name,
          email: payload.email_address,
        };
      case "NATC":
        return { ...payload };
      default:
        throw new Error(`Unknown tenant: ${this.tenant}`);
    }
  }
}
