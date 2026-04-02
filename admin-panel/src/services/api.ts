import axios from 'axios';
import { InventoryItem, StockMovement, LowStockAlert, InventoryStats } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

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

  getStockMovements: async (inventoryId: number): Promise<StockMovement[]> => {
    const response = await api.get(`/inventory/movements/${inventoryId}`);
    return response.data.data;
  },

  getInventoryStats: async (outletId: number): Promise<InventoryStats> => {
    const response = await api.get(`/inventory/stats/${outletId}`);
    return response.data.data;
  },
};

export default api;
