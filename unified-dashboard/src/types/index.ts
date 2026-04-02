export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  is_available: boolean;
  category_name?: string;
}

export interface Order {
  id: number;
  outlet_id: number;
  customer_name: string;
  table_number: string;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'completed';
  total_amount: number;
  payment_status: 'pending' | 'paid';
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: number;
  menu_item_id: number;
  name: string;
  quantity: number;
  price: number;
}

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
  todayRevenue: number;
  pendingOrders: number;
  averageOrderValue: number;
  peakHours: { hour: number; orders: number }[];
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

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface MenuCategory {
  id: number;
  name: string;
  items: MenuItem[];
}
