import axios from '../lib/axios';
import type { Client } from '../types/index.ts';

export const clientService = {
  // Get client by user id
  getByUserId: async (userId: number): Promise<Client> => {
    const response = await axios.get<Client>(`/Client/user/${userId}`);
    return response.data;
  },

  // Get client by id
  getById: async (id: number): Promise<Client> => {
    const response = await axios.get<Client>(`/Client/${id}`);
    return response.data;
  },

  // Update client
  update: async (
    id: number,
    data: {
      height?: number;
      weight?: number;
      medicalConditions?: string;
      allergies?: string;
      dietaryPreferences?: string;
      healthGoals?: string;
    }
  ): Promise<void> => {
    await axios.put(`/Client/${id}`, data);
  },
};
