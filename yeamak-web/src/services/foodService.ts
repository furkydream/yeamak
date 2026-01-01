import axios from '../lib/axios';
import type { Food } from '../types/index.ts';

export const foodService = {
  // Get all foods
  getAll: async (): Promise<Food[]> => {
    const response = await axios.get<Food[]>('/Food');
    return response.data;
  },

  // Get food by id
  getById: async (id: number): Promise<Food> => {
    const response = await axios.get<Food>(`/Food/${id}`);
    return response.data;
  },

  // Search foods
  search: async (searchTerm: string): Promise<Food[]> => {
    const response = await axios.get<Food[]>('/Food/search', {
      params: { searchTerm },
    });
    return response.data;
  },

  // Get foods by category
  getByCategory: async (category: string): Promise<Food[]> => {
    const response = await axios.get<Food[]>('/Food/category', {
      params: { category },
    });
    return response.data;
  },
};
