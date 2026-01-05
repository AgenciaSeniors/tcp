import { useState } from 'react';
import { Search, CreditCard, ShoppingCart, Trash2, Zap, User as UserIcon } from 'lucide-react';
import type { Product, CartItem, User } from '../types';

interface PosViewProps {
  products: Product[];
  cart: CartItem[];
  user: User;
  onAdd: (p: Product) => void;
  onRemove: (id: number) => void;
  onCheckout: () => void;
  total: number;
}

export const PosView = ({ products, cart, user, onAdd, onRemove, onCheckout, total }: PosViewProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [ticketId] = useState(() => Math.floor(Math.random() * 10000).toString().padStart(4, '0'));
  
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.barcode.includes(searchTerm)
  );

  return (
    <div className="flex h-full gap-6">
      {/* Product Catalog */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 flex items-center gap-3">
          <div className="bg-blue-50 p-2 rounded-lg">
            <Search className="text-blue-600" size={20} />
          </div>
          <input 
            type="text" 
            placeholder="Buscar por nombre o código de barras..." 
            className="flex-1 bg-transparent outline-none text-slate-700 font-medium placeholder:text-slate-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
          <div className="hidden md:flex text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100">
            {filteredProducts.length} productos
          </div>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-2">
          {filteredProducts.map(p => (
            <button 
              key={p.id}
              onClick={() => onAdd(p)}
              className={`relative flex flex-col bg-white rounded-xl border border-slate-100 p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-200 group text-left ${p.stock_current <= 0 ? 'opacity-60 grayscale' : ''}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase bg-slate-50 px-1.5 py-0.5 rounded">{p.category}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${p.stock_current <= 5 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  Stock: {p.stock_current}
                </span>
              </div>
              
              <div className="flex-1 mb-3">
                <h3 className="font-semibold text-slate-800 text-sm leading-tight group-hover:text-blue-600 transition-colors">{p.name}</h3>
                <p className="text-xs text-slate-400 mt-1">{p.barcode}</p>
              </div>
              
              <div className="flex justify-between items-center mt-auto">
                <span className="text-lg font-bold text-slate-900">${p.price_sell}</span>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <CreditCard size={14} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Current Ticket */}
      <div className="w-96 bg-white rounded-xl shadow-lg border border-slate-100 flex flex-col h-full overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex justify-between items-center mb-1">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <ShoppingCart className="text-blue-600" size={18} /> Ticket Actual
            </h2>
            <span className="text-xs font-mono text-slate-400">#{ticketId}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white px-2 py-1 rounded border border-slate-100 w-fit">
            <UserIcon size={12} /> {user.name}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-3">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                <ShoppingCart size={32} className="opacity-50" />
              </div>
              <p className="text-sm font-medium">Carrito vacío</p>
              <p className="text-xs max-w-[150px] text-center">Escanea un producto o selecciónalo del catálogo</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-slate-50 group transition-colors border border-transparent hover:border-slate-100">
                <div className="flex-1 min-w-0 mr-3">
                  <div className="text-sm font-semibold text-slate-700 truncate">{item.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                    <span className="bg-slate-100 px-1.5 rounded text-slate-600 font-mono">{item.qty}</span> x ${item.original_price_snapshot}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-800 text-sm">
                    ${item.qty * item.original_price_snapshot}
                  </div>
                </div>
                <button 
                  onClick={() => onRemove(item.id)}
                  className="ml-3 w-7 h-7 flex items-center justify-center rounded text-slate-300 hover:bg-red-50 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-5 bg-slate-900 text-white mt-auto">
          <div className="flex justify-between items-end mb-4">
            <span className="text-slate-400 text-sm">Total a Pagar</span>
            <span className="text-3xl font-bold tracking-tight">${total}</span>
          </div>
          <button 
            onClick={onCheckout}
            disabled={cart.length === 0}
            className={`w-full py-3.5 rounded-lg font-bold flex justify-center items-center gap-2 shadow-lg transition-all ${
              cart.length === 0 
              ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
              : 'bg-emerald-500 hover:bg-emerald-400 text-white hover:shadow-emerald-500/20 hover:-translate-y-0.5'
            }`}
          >
            <Zap size={18} fill="currentColor" /> COBRAR ORDEN
          </button>
        </div>
      </div>
    </div>
  );
};