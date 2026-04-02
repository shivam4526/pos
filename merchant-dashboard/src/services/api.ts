import axios from 'axios';
import { ApiResponse, Order, DashboardStats } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const orderService = {
  getOrders: async (outletId: number): Promise<Order[]> => {
    const response = await api.get<ApiResponse<Order[]>>(`/orders/${outletId}`);
    return response.data.data;
  },

  updateOrderStatus: async (orderId: number, status: string): Promise<Order> => {
    const response = await api.patch<ApiResponse<Order>>(`/orders/${orderId}/status`, { status });
    return response.data.data;
  },
};

export const dashboardService = {
  getStats: async (outletId: number): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<DashboardStats>>(`/dashboard/${outletId}`);
    return response.data.data;
  },
};

export default api;
