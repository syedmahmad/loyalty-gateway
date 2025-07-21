import { Injectable } from '@nestjs/common';
import axiosClient from 'src/common/axios-client';

type Tier = {
  id: number;
  tenant_id: number;
  business_unit_id: number;
  name: string;
  level: number;
};

@Injectable()
export class TiersService {
  async createTier(payload, token) {
    try {
      const response = await axiosClient.post(`/tiers`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          'user-secret': token,
        },
      });
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return response.data;
    } catch (error: any) {
      console.error(
        'Error while creating tier:',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        error?.response?.data || error.message,
      );
      throw new Error(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        error?.response?.data?.message || 'Failed to create tier',
      );
    }
  }

  async findAll(client_id: number, name: string) {
    try {
      const response = await axiosClient.get(
        `/tiers/${client_id}?name=${name}`,
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const tiers = response?.data ? (response?.data?.tiers as Tier[]) : [];
      const grouped: Record<number, Tier[]> = tiers.reduce(
        (acc, tier) => {
          const buId = tier.business_unit_id;
          if (!acc[buId]) {
            acc[buId] = [];
          }
          acc[buId].push(tier);
          return acc;
        },
        {} as Record<number, Tier[]>,
      );
      return grouped;
    } catch (error: any) {
      console.error(
        'Error fetching tiers:',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        error?.response?.data || error.message,
      );
      throw new Error(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        error?.response?.data?.message || 'Failed to fetch tiers',
      );
    }
  }
}
