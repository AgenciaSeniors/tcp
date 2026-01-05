// src/hooks/useShop.ts
import { useState, useEffect } from 'react';
import { Product, CartItem, InventoryLog, User } from '../types';
import { INITIAL_PRODUCTS, INITIAL_LOGS } from '../data/initialData';

export const useShop = (user: User | null) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>(INITIAL_LOGS);
  const [isOnline, setIsOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Simulación Online/Offline
  useEffect(() => {
    const interval = setInterval(() => {
      const online = Math.random() > 0.2; 
      setIsOnline(online);
      if (online) {
        setSyncing(true);
        setTimeout(() => setSyncing(false), 1500);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, qty: p.qty + 1 } : p);
      }
      return [...prev, { ...product, qty: 1, original_price_snapshot: product.price_sell }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(p => p.id !== productId));
  };

  const completeSale = () => {
    if (cart.length === 0 || !user) return;

    const newLogs: InventoryLog[] = cart.map(item => ({
      id: Date.now() + Math.random(),
      productId: item.id,
      productName: item.name,
      user: user.username,
      action: 'VENTA',
      qty: -item.qty,
      timestamp: new Date().toISOString()
    }));

    const updatedProducts = products.map(p => {
      const cartItem = cart.find(c => c.id === p.id);
      if (cartItem) {
        return { ...p, stock_current: p.stock_current - cartItem.qty };
      }
      return p;
    });

    setProducts(updatedProducts);
    setLogs(prev => [...newLogs, ...prev]);
    setCart([]);
    alert('Venta procesada correctamente.');
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.original_price_snapshot * item.qty), 0);

  return {
    products,
    cart,
    logs,
    isOnline,
    syncing,
    addToCart,
    removeFromCart,
    completeSale,
    cartTotal
  };
};