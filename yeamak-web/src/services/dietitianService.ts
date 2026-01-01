import axios from '../lib/axios';
import type { Dietitian, Client } from '../types/index.ts';

export const dietitianService = {
  // Get dietitian by user ID
  getByUserId: async (userId: number): Promise<Dietitian> => {
    const response = await axios.get<Dietitian>(`/Dietitian/user/${userId}`);
    return response.data;
  },

  // Get dietitian by ID
  getById: async (id: number): Promise<Dietitian> => {
    const response = await axios.get<Dietitian>(`/Dietitian/${id}`);
    return response.data;
  },

  // Get all clients for a dietitian
  getClients: async (dietitianId: number): Promise<Client[]> => {
    const response = await axios.get<Client[]>(`/Dietitian/${dietitianId}/clients`);
    return response.data;
  },

  // Update dietitian profile
  update: async (id: number, data: {
    specialization?: string;
    licenseNumber?: string;
    yearsOfExperience?: number;
    bio?: string;
  }): Promise<{ message: string }> => {
    const response = await axios.put<{ message: string }>(`/Dietitian/${id}`, data);
    return response.data;
  },
};
