export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  is_available: boolean;
}

export interface InventoryItem {
  id: number;
  menu_item_id: number;
  item_name: string;
  item_description: string;
  current_stock: number;
  min_stock_level: number;
  unit_cost: number;
  selling_price: number;
  outlet_id: number;
  last_restocked_at: string;
  updated_at: string;
}

export interface StockMovement {
  id: number;
  inventory_id: number;
  movement_type: 'IN' | 'OUT' | 'ADJUSTMENT' | 'WASTE';
  quantity: number;
  reason: string;
  created_by: number;
  created_at: string;
  item_name: string;
}

export interface LowStockAlert {
  id: number;
  inventory_id: number;
  alert_sent: boolean;
  created_at: string;
}

export interface InventoryStats {
  total_items: number;
  low_stock_items: number;
  total_inventory_value: number;
  total_sold_today: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
