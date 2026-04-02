export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  is_available: boolean;
}

export interface MenuCategory {
  id: number;
  name: string;
  items: MenuItem[];
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface OrderItem {
  id: number;
  menu_item_id: number;
  name: string;
  quantity: number;
  price: number;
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

export interface CreateOrderRequest {
  outlet_id: number;
  customer_name: string;
  table_number: string;
  items: {
    menu_item_id: number;
    quantity: number;
  }[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
