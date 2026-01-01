import axios from '../lib/axios';
import type { Appointment } from '../types/index.ts';

export const appointmentService = {
  // Get all appointments for a client
  getByClientId: async (clientId: number): Promise<Appointment[]> => {
    const response = await axios.get<Appointment[]>(`/Appointment/client/${clientId}`);
    return response.data;
  },

  // Get all appointments for a dietitian
  getByDietitianId: async (dietitianId: number): Promise<Appointment[]> => {
    const response = await axios.get<Appointment[]>(`/Appointment/dietitian/${dietitianId}`);
    return response.data;
  },

  // Get a specific appointment by ID
  getById: async (id: number): Promise<Appointment> => {
    const response = await axios.get<Appointment>(`/Appointment/${id}`);
    return response.data;
  },

  // Create a new appointment
  create: async (data: {
    dietitianId: number;
    clientId: number;
    appointmentDate: string;
    duration: string;
    notes?: string;
  }): Promise<Appointment> => {
    const response = await axios.post<Appointment>('/Appointment', data);
    return response.data;
  },

  // Update an appointment
  update: async (id: number, data: {
    appointmentDate?: string;
    duration?: string;
    notes?: string;
    status?: 'Scheduled' | 'Completed' | 'Cancelled' | 'NoShow';
    meetingLink?: string;
  }): Promise<{ message: string }> => {
    const response = await axios.put<{ message: string }>(`/Appointment/${id}`, data);
    return response.data;
  },

  // Delete an appointment
  delete: async (id: number): Promise<{ message: string }> => {
    const response = await axios.delete<{ message: string }>(`/Appointment/${id}`);
    return response.data;
  },
};
