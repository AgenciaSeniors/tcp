// src/types/index.ts

export type Role = 'OWNER' | 'STAFF';
export type AppView = 'POS' | 'DASHBOARD' | 'INVENTORY';

export interface User {
  id: number;
  username: string;
  role: Role;
  name: string;
}

export interface Product {
  id: number;
  barcode: string;
  name: string;
  price_sell: number;
  cost_buy: number;
  stock_current: number;
  category: string;
}

export interface CartItem extends Product {
  qty: number;
  original_price_snapshot: number;
}

export interface InventoryLog {
  id: number;
  productId: number;
  productName: string;
  user: string;
  action: 'VENTA' | 'AJUSTE' | 'INGRESO';
  qty: number;
  timestamp: string;
}