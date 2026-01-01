import axios from '../lib/axios';

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string; // "appointment", "dietplan", "message", "general"
  isRead: boolean;
  createdAt: string;
}

export interface CreateNotificationDto {
  userId: number;
  title: string;
  message: string;
  type: string;
}

export const notificationService = {
  // Get all notifications for a user
  getByUserId: async (userId: number): Promise<Notification[]> => {
    const response = await axios.get<Notification[]>(`/Notification/user/${userId}`);
    return response.data;
  },

  // Get unread notifications for a user
  getUnreadByUserId: async (userId: number): Promise<Notification[]> => {
    const response = await axios.get<Notification[]>(`/Notification/user/${userId}/unread`);
    return response.data;
  },

  // Create a notification
  create: async (data: CreateNotificationDto): Promise<Notification> => {
    const response = await axios.post<Notification>('/Notification', data);
    return response.data;
  },

  // Mark notification as read
  markAsRead: async (notificationId: number): Promise<{ message: string }> => {
    const response = await axios.put<{ message: string }>(`/Notification/${notificationId}/mark-read`);
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async (userId: number): Promise<{ message: string }> => {
    const response = await axios.put<{ message: string }>(`/Notification/user/${userId}/mark-all-read`);
    return response.data;
  },

  // Delete a notification
  delete: async (notificationId: number): Promise<{ message: string }> => {
    const response = await axios.delete<{ message: string }>(`/Notification/${notificationId}`);
    return response.data;
  },
};
