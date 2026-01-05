// src/data/initialData.ts
import { Product, InventoryLog } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  { id: 1, barcode: '785001', name: 'Refresco TuKola 330ml', price_sell: 180, cost_buy: 120, stock_current: 45, category: 'Bebidas' },
  { id: 2, barcode: '785002', name: 'Cerveza Cristal', price_sell: 250, cost_buy: 190, stock_current: 24, category: 'Bebidas' },
  { id: 3, barcode: '785003', name: 'Paquete Café Cubita', price_sell: 1200, cost_buy: 900, stock_current: 10, category: 'Despensa' },
  { id: 4, barcode: '785004', name: 'Aceite Vegetal 1L', price_sell: 800, cost_buy: 650, stock_current: 5, category: 'Despensa' },
  { id: 5, barcode: '785005', name: 'Gouda Cheese Block', price_sell: 3500, cost_buy: 2800, stock_current: 2, category: 'Refrigerados' },
  { id: 6, barcode: '785006', name: 'Malta Bucanero', price_sell: 220, cost_buy: 160, stock_current: 60, category: 'Bebidas' },
];

export const INITIAL_LOGS: InventoryLog[] = [
  { id: 1, productId: 1, productName: 'Refresco TuKola 330ml', user: 'admin', action: 'INGRESO', qty: 50, timestamp: new Date().toISOString() }
];