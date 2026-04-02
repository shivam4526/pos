import axios from 'axios';
import { Order, DashboardStats, MenuItem, InventoryItem, MenuCategory } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Menu Services
export const menuService = {
  getMenu: async (outletId: number): Promise<MenuCategory[]> => {
    const response = await api.get(`/menu/${outletId}`);
    return response.data.data;
  },
};

// Order Services
export const orderService = {
  getOrders: async (outletId: number): Promise<Order[]> => {
    const response = await api.get(`/orders/${outletId}`);
    return response.data.data;
  },
  
  getOrder: async (orderId: number): Promise<Order> => {
    const response = await api.get(`/orders/order/${orderId}`);
    return response.data.data;
  },
  
  createOrder: async (orderData: any): Promise<Order> => {
    const response = await api.post('/orders', orderData);
    return response.data.data;
  },
  
  updateOrderStatus: async (orderId: number, status: string): Promise<void> => {
    await api.patch(`/orders/${orderId}/status`, { status });
  },
};

// Dashboard Services
export const dashboardService = {
  getStats: async (outletId: number): Promise<DashboardStats> => {
    const response = await api.get(`/dashboard/${outletId}`);
    return response.data.data;
  },
};

// Inventory Services
export const inventoryService = {
  getInventory: async (outletId: number): Promise<InventoryItem[]> => {
    const response = await api.get(`/inventory/${outletId}`);
    return response.data.data;
  },

  updateStock: async (inventoryId: number, quantity: number, movementType: string, reason: string): Promise<any> => {
    const response = await api.put('/inventory/stock', {
      inventoryId,
      quantity,
      movementType,
      reason
    });
    return response.data;
  },

  getLowStockItems: async (outletId: number): Promise<InventoryItem[]> => {
    const response = await api.get(`/inventory/low-stock/${outletId}`);
    return response.data.data;
  },
};

export default api;
