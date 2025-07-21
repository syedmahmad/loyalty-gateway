export interface TenantMapperInterface {
  map(action: string, payload: any): any;
}
