import axiosClient from '../../../api/axios/client';

export interface WardrobeItem {
  id: string;
  userId: string;
  name: string;
  imageUrl: string;
  category: string;
  color?: string;
  brand?: string;
  notes?: string;
  createdAt: string;
}

export const wardrobeService = {
  getWardrobeItems: async () => {
    return axiosClient.get<WardrobeItem[]>('/wardrobe');
  },

  createWardrobeItem: async (data: Partial<WardrobeItem>) => {
    return axiosClient.post<WardrobeItem>('/wardrobe', data);
  },

  updateWardrobeItem: async (id: string, data: Partial<WardrobeItem>) => {
    return axiosClient.patch<WardrobeItem>(`/wardrobe/${id}`, data);
  },

  deleteWardrobeItem: async (id: string) => {
    return axiosClient.delete(`/wardrobe/${id}`);
  }
};