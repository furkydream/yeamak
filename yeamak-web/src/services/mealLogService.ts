import axios from '../lib/axios';
import type { MealLog } from '../types/index.ts';

export const mealLogService = {
  // Get all meal logs for a client
  getByClientId: async (clientId: number): Promise<MealLog[]> => {
    const response = await axios.get<MealLog[]>(`/MealLog/client/${clientId}`);
    return response.data;
  },

  // Get meal logs by date range
  getByDateRange: async (
    clientId: number,
    startDate: string,
    endDate: string
  ): Promise<MealLog[]> => {
    const response = await axios.get<MealLog[]>(
      `/MealLog/client/${clientId}/daterange`,
      {
        params: { startDate, endDate },
      }
    );
    return response.data;
  },

  // Get single meal log
  getById: async (id: number): Promise<MealLog> => {
    const response = await axios.get<MealLog>(`/MealLog/${id}`);
    return response.data;
  },

  // Create meal log
  create: async (data: {
    clientId: number;
    mealType: string;
    mealDate: string;
    description?: string;
    photoUrl?: string;
  }): Promise<MealLog> => {
    const response = await axios.post<MealLog>('/MealLog', data);
    return response.data;
  },

  // Update meal log
  update: async (
    id: number,
    data: {
      clientId: number;
      mealType: string;
      mealDate: string;
      description?: string;
      photoUrl?: string;
    }
  ): Promise<void> => {
    await axios.put(`/MealLog/${id}`, data);
  },

  // Delete meal log
  delete: async (id: number): Promise<void> => {
    await axios.delete(`/MealLog/${id}`);
  },

  // Add item to meal log
  addItem: async (
    mealLogId: number,
    data: { foodId: number; quantity: number }
  ): Promise<void> => {
    await axios.post(`/MealLog/${mealLogId}/items`, data);
  },

  // Update meal log item
  updateItem: async (
    itemId: number,
    data: { foodId: number; quantity: number }
  ): Promise<void> => {
    await axios.put(`/MealLog/items/${itemId}`, data);
  },

  // Remove item from meal log
  removeItem: async (itemId: number): Promise<void> => {
    await axios.delete(`/MealLog/items/${itemId}`);
  },
};
