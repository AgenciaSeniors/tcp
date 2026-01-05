import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, Lock, ShoppingCart, LayoutDashboard, 
  Package, LogOut, Wifi, WifiOff, RefreshCw, 
  Search, Trash2, AlertTriangle,
  BarChart3, Fingerprint, EyeOff,
  Zap, CreditCard, ChevronRight, User as UserIcon
} from 'lucide-react';

// --- MOCK SECURITY & DATABASE LAYER ---

const SecurityLayer = {
  getHardwareId: () => {
    let hwId = localStorage.getItem('sys_hw_fingerprint');
    if (!hwId) {
      hwId = 'HW-' + Math.random().toString(36).substr(2, 9).toUpperCase() + '-MB-' + Date.now();
      localStorage.setItem('sys_hw_fingerprint', hwId);
    }
    return hwId;
  },
  
  encrypt: (data: unknown) => {
    return btoa(JSON.stringify(data));
  },

  decrypt: (cipher: string) => {
    try {
      return JSON.parse(atob(cipher));
    } catch {
      return null;
    }
  },

  hashPassword: (pwd: string) => {
    return btoa(pwd).split('').reverse().join('');
  }
};

// --- TYPES ---

type Role = 'OWNER' | 'STAFF';
type AppView = 'POS' | 'DASHBOARD' | 'INVENTORY';

interface User {
  id: number;
  username: string;
  role: Role;
  name: string;
}

interface Product {
  id: number;
  barcode: string;
  name: string;
  price_sell: number;
  cost_buy: number;
  stock_current: number;
  category: string;
}

interface CartItem extends Product {
  qty: number;
  original_price_snapshot: number;
}

interface InventoryLog {
  id: number;
  productId: number;
  productName: string;
  user: string;
  action: 'VENTA' | 'AJUSTE' | 'INGRESO';
  qty: number;
  timestamp: string;
}

// --- INITIAL DATA ---

const INITIAL_PRODUCTS: Product[] = [
  { id: 1, barcode: '785001', name: 'Refresco TuKola 330ml', price_sell: 180, cost_buy: 120, stock_current: 45, category: 'Bebidas' },
  { id: 2, barcode: '785002', name: 'Cerveza Cristal', price_sell: 250, cost_buy: 190, stock_current: 24, category: 'Bebidas' },
  { id: 3, barcode: '785003', name: 'Paquete Café Cubita', price_sell: 1200, cost_buy: 900, stock_current: 10, category: 'Despensa' },
  { id: 4, barcode: '785004', name: 'Aceite Vegetal 1L', price_sell: 800, cost_buy: 650, stock_current: 5, category: 'Despensa' },
  { id: 5, barcode: '785005', name: 'Gouda Cheese Block', price_sell: 3500, cost_buy: 2800, stock_current: 2, category: 'Refrigerados' },
  { id: 6, barcode: '785006', name: 'Malta Bucanero', price_sell: 220, cost_buy: 160, stock_current: 60, category: 'Bebidas' },
];

const INITIAL_LOGS: InventoryLog[] = [
  { id: 1, productId: 1, productName: 'Refresco TuKola 330ml', user: 'admin', action: 'INGRESO', qty: 50, timestamp: new Date().toISOString() }
];

// --- COMPONENTS ---

const BootScreen = ({ onBootComplete }: { onBootComplete: () => void }) => {
  const [status, setStatus] = useState('Inicializando Kernel...');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const steps = [
      { msg: 'Leyendo Hardware Fingerprint...', time: 800 },
      { msg: 'Verificando Integridad de Base de Datos...', time: 1500 },
      { msg: 'Descifrando Claves AES-256...', time: 1000 },
      { msg: 'Cargando Módulos de Seguridad...', time: 800 },
      { msg: 'Sistema Listo.', time: 500 },
    ];

    let currentStep = 0;

    const interval = setInterval(() => {
      if (currentStep >= steps.length) {
        clearInterval(interval);
        setTimeout(onBootComplete, 500);
        return;
      }
      setStatus(steps[currentStep].msg);
      setProgress(((currentStep + 1) / steps.length) * 100);
      currentStep++;
    }, 800);

    return () => clearInterval(interval);
  }, [onBootComplete]);

  return (
    <div className="h-screen bg-slate-950 flex flex-col items-center justify-center font-mono relative overflow-hidden">
      {/* Background Matrix-like effect simulation */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(0deg, transparent 24%, #22c55e 25%, #22c55e 26%, transparent 27%, transparent 74%, #22c55e 75%, #22c55e 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, #22c55e 25%, #22c55e 26%, transparent 27%, transparent 74%, #22c55e 75%, #22c55e 76%, transparent 77%, transparent)', backgroundSize: '50px 50px' }}>
      </div>

      <div className="z-10 bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl flex flex-col items-center max-w-md w-full">
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 animate-pulse border border-emerald-500/30">
          <Fingerprint size={40} className="text-emerald-500" />
        </div>
        
        <h1 className="text-3xl font-bold mb-2 tracking-widest text-white">TCP GUARD</h1>
        <p className="text-xs text-emerald-500 mb-8 font-semibold tracking-wider">SECURE OFFLINE SYSTEM v1.0</p>
        
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-4">
          <div 
            className="h-full bg-emerald-500 shadow-[0_0_10px_#10b981] transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <div className="flex justify-between w-full text-xs text-slate-500 font-medium">
          <span>{status}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>
      
      <p className="absolute bottom-8 text-[10px] text-slate-700">HARDWARE ID: {SecurityLayer.getHardwareId()}</p>
    </div>
  );
};

const LoginScreen = ({ onLogin }: { onLogin: (u: User) => void }) => {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (user === 'admin' && pass === 'admin') {
      onLogin({ id: 1, username: 'admin', role: 'OWNER', name: 'Roberto (Dueño)' });
    } else if (user === 'cajero' && pass === '1234') {
      onLogin({ id: 2, username: 'cajero', role: 'STAFF', name: 'Ana (Cajera)' });
    } else {
      setError('Credenciales inválidas.');
    }
  };

  return (
    <div className="h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col md:flex-row h-auto md:h-96">
        {/* Left Side (Visual) */}
        <div className="hidden md:flex w-1/2 bg-slate-900 p-8 flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600/20 to-purple-600/20 z-0"></div>
          <div className="z-10">
            <Shield className="w-12 h-12 mb-4 text-emerald-400" />
            <h2 className="text-2xl font-bold">Seguridad Bancaria</h2>
            <p className="text-slate-400 text-sm mt-2">Tus datos nunca salen de este dispositivo sin cifrado.</p>
          </div>
          <div className="z-10 text-xs text-slate-500">© 2024 TCP Soft</div>
        </div>

        {/* Right Side (Form) */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
          <h2 className="text-xl font-bold text-slate-800 mb-1">Bienvenido</h2>
          <p className="text-sm text-slate-500 mb-6">Inicia sesión para operar</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 uppercase">Usuario</label>
              <div className="relative">
                <UserIcon size={16} className="absolute left-3 top-3 text-slate-400" />
                <input 
                  type="text" 
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm text-slate-800 font-medium"
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  placeholder="Ej: cajero"
                  autoFocus
                />
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 uppercase">Contraseña</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
                <input 
                  type="password" 
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm text-slate-800 font-medium"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="•••••••"
                />
              </div>
            </div>
            
            {error && <div className="text-red-500 text-xs bg-red-50 p-2 rounded flex items-center gap-1"><AlertTriangle size={12}/> {error}</div>}
            
            <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-lg font-bold text-sm transition-all shadow-lg shadow-slate-900/20 mt-2">
              ACCEDER AL SISTEMA
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const SupervisorPinModal = ({ isOpen, onClose, onSuccess }: { isOpen: boolean, onClose: () => void, onSuccess: () => void }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const verify = () => {
    if (pin === '9999') {
      onSuccess();
      onClose();
      setPin('');
      setError('');
    } else {
      setError('PIN Incorrecto');
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-xs border border-red-100 transform transition-all scale-100">
        <div className="flex flex-col items-center mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-3 text-red-600">
            <Lock size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Autorización Requerida</h3>
          <p className="text-xs text-center text-slate-500">Esta acción sensible requiere PIN de supervisor</p>
        </div>

        <input 
          type="password" 
          placeholder="PIN (9999)"
          className="w-full text-center text-3xl font-bold tracking-[0.5em] border-2 border-slate-200 rounded-lg py-3 mb-3 focus:border-red-500 focus:ring-0 outline-none transition text-slate-700"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          maxLength={4}
          autoFocus
        />
        
        {error && <p className="text-red-500 text-xs text-center mb-4 font-bold">{error}</p>}
        
        <div className="grid grid-cols-2 gap-3">
          <button onClick={onClose} className="py-2.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 font-semibold text-sm transition">Cancelar</button>
          <button onClick={verify} className="py-2.5 bg-red-600 hover:bg-red-700 rounded-lg text-white font-semibold text-sm shadow-md shadow-red-600/20 transition">Autorizar</button>
        </div>
      </div>
    </div>
  );
};

// --- EXTRACTED VIEW COMPONENTS ---

const PosView = ({ 
  products, 
  cart, 
  user, 
  onAdd, 
  onRemove, 
  onCheckout, 
  total 
}: { 
  products: Product[], 
  cart: CartItem[], 
  user: User, 
  onAdd: (p: Product) => void, 
  onRemove: (id: number) => void,
  onCheckout: () => void,
  total: number
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // SOLUCIÓN DEFINITIVA DE IMPUREZA: Usamos useState con inicializador (lazy initialization)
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

const InventoryView = ({ products, user, logs }: { products: Product[], user: User, logs: InventoryLog[] }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-100 h-full flex flex-col overflow-hidden">
    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
      <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
        <Package className="text-blue-600" size={20} /> Inventario & Auditoría
      </h2>
      {user.role === 'STAFF' && (
         <div className="px-3 py-1 bg-amber-50 text-amber-700 text-xs rounded-full border border-amber-100 flex items-center gap-1.5 font-medium">
           <EyeOff size={12} />
           Vista Restringida
         </div>
      )}
    </div>

    <div className="flex gap-0 h-full overflow-hidden">
      {/* Stock List */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 font-medium sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="p-4 w-1/3">Producto</th>
              <th className="p-4">Categoría</th>
              <th className="p-4 text-center">Stock</th>
              <th className="p-4 text-right">Precio Venta</th>
              {user.role === 'OWNER' && <th className="p-4 text-right bg-purple-50/50 text-purple-700">Costo</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map(p => (
              <tr key={p.id} className="hover:bg-slate-50/80 transition-colors group">
                <td className="p-4">
                  <div className="font-semibold text-slate-700">{p.name}</div>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">{p.barcode}</div>
                </td>
                <td className="p-4">
                  <span className="px-2 py-1 rounded bg-slate-100 text-slate-500 text-xs font-medium">{p.category}</span>
                </td>
                <td className="p-4 text-center">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${p.stock_current <= 5 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {p.stock_current}
                  </span>
                </td>
                <td className="p-4 text-right font-medium text-slate-700">${p.price_sell}</td>
                {user.role === 'OWNER' && (
                  <td className="p-4 text-right bg-purple-50/30 text-purple-700 font-mono font-medium">${p.cost_buy}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Audit Log */}
      <div className="w-80 border-l border-slate-100 bg-slate-50/50 flex flex-col">
        <div className="p-4 border-b border-slate-200/50 bg-slate-100/50 backdrop-blur-sm">
           <h3 className="font-bold text-xs text-slate-500 uppercase tracking-wider">Bitácora de Eventos</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
           {logs.map(log => (
             <div key={log.id} className="relative pl-4 group">
               {/* Timeline line */}
               <div className="absolute left-0 top-1 bottom-[-20px] w-0.5 bg-slate-200 group-last:bottom-auto group-last:h-full"></div>
               {/* Timeline dot */}
               <div className={`absolute left-[-2px] top-1.5 w-1.5 h-1.5 rounded-full ring-2 ring-white ${log.qty < 0 ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
               
               <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                 <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${log.qty < 0 ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                      {log.action}
                    </span>
                 </div>
                 <div className="text-xs font-medium text-slate-700 line-clamp-2">{log.productName}</div>
                 <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-50">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-600">
                        {log.user.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-[10px] text-slate-500">{log.user}</span>
                    </div>
                    <span className={`text-xs font-bold ${log.qty < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                      {log.qty > 0 ? '+' : ''}{log.qty}
                    </span>
                 </div>
               </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  </div>
);

const DashboardView = ({ user, products, logs, isOnline }: { user: User, products: Product[], logs: InventoryLog[], isOnline: boolean }) => {
  if (user.role !== 'OWNER') {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
           <Lock size={32} />
        </div>
        <h2 className="text-lg font-bold text-slate-700">Acceso Restringido</h2>
        <p className="text-sm">Métricas financieras reservadas para Gerencia.</p>
      </div>
    );
  }

  const totalSales = logs.filter(l => l.action === 'VENTA').reduce((acc, l) => acc + (Math.abs(l.qty) * (products.find(p => p.id === l.productId)?.price_sell || 0)), 0);
  const lowStockCount = products.filter(p => p.stock_current <= 5).length;
  
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Panel Gerencial</h2>
           <p className="text-slate-500 text-sm">Resumen de operaciones y estado del sistema</p>
        </div>
        <div className="text-right">
           <div className="text-sm font-semibold text-slate-700">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-600 to-blue-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/4 -translate-y-1/4">
             <BarChart3 size={150} />
          </div>
          <div className="relative z-10">
            <div className="text-blue-100 text-sm font-medium mb-1">Ventas Totales (Sesión)</div>
            <div className="text-4xl font-bold mb-4">${totalSales.toLocaleString()}</div>
            <div className="flex items-center gap-2 text-xs bg-white/10 w-fit px-3 py-1.5 rounded-full backdrop-blur-sm">
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`}></div>
              {isOnline ? 'Nube Sincronizada' : 'Modo Offline Activo'}
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="text-slate-500 text-sm font-medium mb-1 flex items-center justify-between">
              Alertas de Stock
              <AlertTriangle size={16} className={lowStockCount > 0 ? "text-red-500" : "text-slate-300"} />
            </div>
            <div className={`text-3xl font-bold ${lowStockCount > 0 ? "text-red-600" : "text-emerald-600"}`}>
              {lowStockCount}
            </div>
            <div className="text-xs text-slate-400 mt-1">Productos bajo mínimo</div>
          </div>
          {lowStockCount > 0 && (
             <div className="mt-4 text-xs bg-red-50 text-red-700 p-2 rounded">
                Requiere reabastecimiento urgente.
             </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
             <div className="text-slate-500 text-sm font-medium mb-1">Movimientos</div>
             <div className="text-3xl font-bold text-slate-800">{logs.length}</div>
             <div className="text-xs text-slate-400 mt-1">Transacciones hoy</div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
             <div className="h-full bg-slate-800 w-3/4 rounded-full"></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-80">
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-slate-300 border-dashed">
            <BarChart3 size={48} className="mb-2 opacity-50" />
            <span className="text-sm font-medium">Gráfico de Ventas (Próximamente)</span>
         </div>
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
            <h3 className="font-bold text-slate-700 mb-4 text-sm">Actividad Reciente</h3>
            <div className="flex-1 overflow-y-auto space-y-3">
               {logs.slice(0, 5).map(log => (
                  <div key={log.id} className="flex justify-between items-center text-sm pb-3 border-b border-slate-50 last:border-0">
                     <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${log.action === 'VENTA' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                           {log.action.charAt(0)}
                        </div>
                        <div>
                           <div className="font-medium text-slate-700">{log.productName}</div>
                           <div className="text-xs text-slate-400">{log.user} • {new Date(log.timestamp).toLocaleTimeString()}</div>
                        </div>
                     </div>
                     <span className={`font-mono font-bold ${log.qty < 0 ? 'text-slate-700' : 'text-emerald-600'}`}>
                        {log.qty > 0 ? '+' : ''}{log.qty}
                     </span>
                  </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};

// --- MAIN APP CONTENT ---

const AppContent = ({ user, onLogout }: { user: User, onLogout: () => void }) => {
  const [view, setView] = useState<AppView>('POS');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>(INITIAL_LOGS);
  const [isOnline, setIsOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  
  const [showPin, setShowPin] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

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

  const requireSupervisor = (action: () => void) => {
    if (user.role === 'OWNER') {
      action();
    } else {
      setPendingAction(() => action);
      setShowPin(true);
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, qty: p.qty + 1 } : p);
      }
      return [...prev, { ...product, qty: 1, original_price_snapshot: product.price_sell }];
    });
  };

  const handleRemoveFromCart = (productId: number) => {
    requireSupervisor(() => {
      setCart(prev => prev.filter(p => p.id !== productId));
    });
  };

  const completeSale = () => {
    if (cart.length === 0) return;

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

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans selection:bg-blue-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-20">
        <div className="p-6">
          <div className="flex items-center gap-3 text-emerald-400 mb-1">
            <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
               <Shield size={20} /> 
            </div>
            <span className="font-bold tracking-wider text-lg">TCP GUARD</span>
          </div>
          <div className="text-[10px] text-slate-500 pl-1">SISTEMA POS OFFLINE v1.2</div>
        </div>

        <nav className="flex-1 px-3 space-y-1 mt-4">
          {[
            { id: 'POS', icon: ShoppingCart, label: 'Punto de Venta' },
            { id: 'INVENTORY', icon: Package, label: 'Inventario' },
            { id: 'DASHBOARD', icon: LayoutDashboard, label: 'Finanzas' },
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setView(item.id as AppView)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                view === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 relative z-10">
                <item.icon size={20} className={view === item.id ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                <span className="font-medium text-sm">{item.label}</span>
              </div>
              {view === item.id && <ChevronRight size={16} className="text-blue-200" />}
            </button>
          ))}
        </nav>

        <div className="p-4 m-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-sm shadow-inner ring-2 ring-slate-700">
              {user.username[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">{user.name}</div>
              <div className="text-xs text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded w-fit mt-0.5">{user.role}</div>
            </div>
          </div>
          <button onClick={onLogout} className="w-full py-2 flex items-center justify-center gap-2 text-xs font-semibold text-red-300 hover:text-red-200 hover:bg-red-500/10 rounded-lg transition border border-transparent hover:border-red-500/20">
            <LogOut size={14} /> CERRAR SESIÓN
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Bar */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-8 z-10 sticky top-0">
          <div>
             <h1 className="text-xl font-bold text-slate-800">
               {view === 'POS' && 'Caja Principal'}
               {view === 'INVENTORY' && 'Gestión de Stock'}
               {view === 'DASHBOARD' && 'Dashboard Gerencial'}
             </h1>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Sync Indicator */}
             <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
               syncing 
                 ? 'bg-blue-50 text-blue-600 border-blue-100' 
                 : isOnline 
                   ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                   : 'bg-amber-50 text-amber-600 border-amber-100'
             }`}>
               {syncing ? <RefreshCw size={14} className="animate-spin" /> : (isOnline ? <Wifi size={14} /> : <WifiOff size={14} />)}
               {syncing ? 'Sincronizando...' : (isOnline ? 'Online' : 'Modo Offline')}
             </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 p-6 overflow-hidden bg-slate-50/50">
          {view === 'POS' && (
            <PosView 
              products={products}
              cart={cart}
              user={user}
              onAdd={addToCart}
              onRemove={handleRemoveFromCart}
              onCheckout={completeSale}
              total={cartTotal}
            />
          )}
          {view === 'INVENTORY' && (
            <InventoryView 
              products={products}
              user={user}
              logs={logs}
            />
          )}
          {view === 'DASHBOARD' && (
            <DashboardView 
              user={user}
              products={products}
              logs={logs}
              isOnline={isOnline}
            />
          )}
        </div>
      </main>

      <SupervisorPinModal 
        isOpen={showPin} 
        onClose={() => { setShowPin(false); setPendingAction(null); }}
        onSuccess={() => { if(pendingAction) pendingAction(); }}
      />
    </div>
  );
};

export default function App() {
  const [booted, setBooted] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  if (!booted) {
    return <BootScreen onBootComplete={() => setBooted(true)} />;
  }

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  return <AppContent user={user} onLogout={() => setUser(null)} />;
}