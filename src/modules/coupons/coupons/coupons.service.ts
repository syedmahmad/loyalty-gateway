import { Injectable } from '@nestjs/common';
import axiosClient from 'src/common/axios-client';

@Injectable()
export class CouponsService {
  async findAll(client_id: number) {
    try {
      const response = await axiosClient.get(`/coupons/${client_id}`);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return response.data;
    } catch (error: any) {
      console.error(
        'Error fetching coupons:',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        error?.response?.data || error.message,
      );

      throw new Error(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        error?.response?.data?.message || 'Failed to fetch coupons',
      );
    }
  }
}
