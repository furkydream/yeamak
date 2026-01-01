import axios from '../lib/axios';

export interface WeightLog {
  id: number;
  clientId: number;
  clientName: string;
  logDate: string;
  weight: number;
  notes?: string;
}

export interface CreateWeightLogDto {
  clientId: number;
  logDate: string;
  weight: number;
  notes?: string;
}

export const weightLogService = {
  // Get all weight logs for a client
  getByClientId: async (clientId: number): Promise<WeightLog[]> => {
    const response = await axios.get<WeightLog[]>(`/WeightLog/client/${clientId}`);
    return response.data;
  },

  // Get latest weight log for a client
  getLatestByClientId: async (clientId: number): Promise<WeightLog> => {
    const response = await axios.get<WeightLog>(`/WeightLog/client/${clientId}/latest`);
    return response.data;
  },

  // Get a specific weight log by ID
  getById: async (id: number): Promise<WeightLog> => {
    const response = await axios.get<WeightLog>(`/WeightLog/${id}`);
    return response.data;
  },

  // Create a new weight log
  create: async (data: CreateWeightLogDto): Promise<WeightLog> => {
    const response = await axios.post<WeightLog>('/WeightLog', data);
    return response.data;
  },

  // Update a weight log
  update: async (id: number, data: CreateWeightLogDto): Promise<{ message: string }> => {
    const response = await axios.put<{ message: string }>(`/WeightLog/${id}`, data);
    return response.data;
  },

  // Delete a weight log
  delete: async (id: number): Promise<{ message: string }> => {
    const response = await axios.delete<{ message: string }>(`/WeightLog/${id}`);
    return response.data;
  },
};
