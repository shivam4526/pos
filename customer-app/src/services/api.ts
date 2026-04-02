import axios from 'axios';
import { ApiResponse, MenuCategory, Order, CreateOrderRequest } from '../types';

declare const process: {
  env: {
    REACT_APP_API_URL?: string;
  };
};

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const menuService = {
  getMenu: async (outletId: number): Promise<MenuCategory[]> => {
    const response = await api.get<ApiResponse<MenuCategory[]>>(`/menu/${outletId}`);
    return response.data.data;
  },
};

export const orderService = {
  getOrders: async (outletId: number): Promise<Order[]> => {
    const response = await api.get<ApiResponse<Order[]>>(`/orders/${outletId}`);
    return response.data.data;
  },

  createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
    const response = await api.post<ApiResponse<Order>>('/orders', orderData);
    return response.data.data;
  },

  getOrder: async (orderId: number): Promise<Order> => {
    const response = await api.get<ApiResponse<Order>>(`/orders/order/${orderId}`);
    return response.data.data;
  },

  updateOrderStatus: async (orderId: number, status: string): Promise<Order> => {
    const response = await api.patch<ApiResponse<Order>>(`/orders/${orderId}/status`, { status });
    return response.data.data;
  },
};

export default api;
