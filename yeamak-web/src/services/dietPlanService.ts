import axios from '../lib/axios';
import type { DietPlan } from '../types/index.ts';

export const dietPlanService = {
  // Get all diet plans for a client
  getByClientId: async (clientId: number): Promise<DietPlan[]> => {
    const response = await axios.get<DietPlan[]>(`/DietPlan/client/${clientId}`);
    return response.data;
  },

  // Get a specific diet plan by ID
  getById: async (id: number): Promise<DietPlan> => {
    const response = await axios.get<DietPlan>(`/DietPlan/${id}`);
    return response.data;
  },

  // Create a new diet plan (Dietitian only)
  create: async (data: {
    clientId: number;
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    targetCalories: number;
    targetProtein: number;
    targetCarbs: number;
    targetFat: number;
  }): Promise<DietPlan> => {
    const response = await axios.post<DietPlan>('/DietPlan', data);
    return response.data;
  },

  // Update a diet plan (Dietitian only)
  update: async (id: number, data: {
    name?: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    targetCalories?: number;
    targetProtein?: number;
    targetCarbs?: number;
    targetFat?: number;
    isActive?: boolean;
  }): Promise<{ message: string }> => {
    const response = await axios.put<{ message: string }>(`/DietPlan/${id}`, data);
    return response.data;
  },

  // Delete a diet plan (Dietitian only)
  delete: async (id: number): Promise<{ message: string }> => {
    const response = await axios.delete<{ message: string }>(`/DietPlan/${id}`);
    return response.data;
  },
};
