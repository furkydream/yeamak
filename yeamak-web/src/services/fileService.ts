import axios from '../lib/axios';

export const fileService = {
  // Upload a file
  upload: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post<{ url: string }>('/File/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete a file
  delete: async (fileName: string): Promise<{ message: string }> => {
    const response = await axios.delete<{ message: string }>(`/File/${fileName}`);
    return response.data;
  },
};
