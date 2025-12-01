import { DeliveryZone } from '@/types';
import { api } from './api';

export const deliveryZoneService = {
  async getAllActive(): Promise<DeliveryZone[]> {
    try {
      const response = await api.get('/api/delivery-zones');
      return response.data as DeliveryZone[];
    } catch (error) {
      console.error('Erreur service delivery zones:', error);
      throw error;
    }
  },

  async getDeliveryZoneById(id: string): Promise<DeliveryZone> {
    try {
      const response = await api.get(`/api/delivery-zones/${id}`);
      return response.data as DeliveryZone;
    } catch (error) {
      console.error('Erreur service delivery zones:', error);
      throw error;
    }
  }
};