export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Order {
  id: string;
  customer_name: string;
  table_number: string;
  total_amount: number;
  status: 'pending' | 'preparing' | 'completed';
  created_at: string;
  order_items?: {
    id: string;
    quantity: number;
    unit_price: number;
    menu_items: {
      name: string;
    };
  }[];
}