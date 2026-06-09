import apiClient from '../axios/client';

export interface IOrder {
  _id: string;
  orderNumber: string;
  productId: string;
  name: string;
  price: number;
  thumbnail: string;
  size: string;
  status: string;
  type: string;
  createdAt: string;
}

export interface OrdersResponse {
  success: boolean;
  data: IOrder[];
}

export const getOrders = async (): Promise<OrdersResponse> => {
  const response = await apiClient.get('/orders');
  return response.data;
};

export const createOrders = async (items: any[]): Promise<OrdersResponse> => {
  const response = await apiClient.post('/orders', { items });
  return response.data;
};

export default {
  getOrders,
  createOrders,
};
