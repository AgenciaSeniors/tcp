// src/App.tsx
import { useState } from 'react';
import { 
  Shield, ShoppingCart, LayoutDashboard, Package, 
  LogOut, Wifi, WifiOff, RefreshCw, ChevronRight 
} from 'lucide-react';

// Tipos
import type { User, AppView } from './types';

// Componentes
import { BootScreen } from './components/BootScreen';
import { LoginScreen } from './components/LoginScreen';
import { PosView } from './components/PosView';
import { InventoryView } from './components/InventoryView';
import { DashboardView } from './components/DashboardView';
import { SupervisorPinModal } from './components/SupervisorPinModal';

// Hooks
import { useShop } from './hooks/useShop';

export default function App() {
  // Estado Global de Sesión
  const [booted, setBooted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<AppView>('POS');
  
  // Estado para Modal de Supervisor
  const [showPin, setShowPin] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Hook Principal de Lógica de Negocio
  const { 
    products, cart, logs, isOnline, syncing, 
    addToCart, removeFromCart, completeSale, cartTotal 
  } = useShop(user);

  // Lógica de Supervisor (UI)
  const requireSupervisor = (action: () => void) => {
    if (user?.role === 'OWNER') {
      action();
    } else {
      setPendingAction(() => action);
      setShowPin(true);
    }
  };

  const handleRemoveWithAuth = (id: number) => {
    requireSupervisor(() => removeFromCart(id));
  };

  // --- RENDERS ---

  if (!booted) return <BootScreen onBootComplete={() => setBooted(true)} />;
  if (!user) return <LoginScreen onLogin={setUser} />;

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans selection:bg-blue-100">
      {/* Sidebar - Podrías extraerlo también a components/Sidebar.tsx */}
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
          <button onClick={() => setUser(null)} className="w-full py-2 flex items-center justify-center gap-2 text-xs font-semibold text-red-300 hover:text-red-200 hover:bg-red-500/10 rounded-lg transition border border-transparent hover:border-red-500/20">
            <LogOut size={14} /> CERRAR SESIÓN
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-8 z-10 sticky top-0">
          <h1 className="text-xl font-bold text-slate-800">
             {view === 'POS' && 'Caja Principal'}
             {view === 'INVENTORY' && 'Gestión de Stock'}
             {view === 'DASHBOARD' && 'Dashboard Gerencial'}
          </h1>
          
          <div className="flex items-center gap-4">
             <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
               syncing ? 'bg-blue-50 text-blue-600 border-blue-100' : isOnline ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
             }`}>
               {syncing ? <RefreshCw size={14} className="animate-spin" /> : (isOnline ? <Wifi size={14} /> : <WifiOff size={14} />)}
               {syncing ? 'Sincronizando...' : (isOnline ? 'Online' : 'Modo Offline')}
             </div>
          </div>
        </header>

        <div className="flex-1 p-6 overflow-hidden bg-slate-50/50">
          {view === 'POS' && (
            <PosView 
              products={products}
              cart={cart}
              user={user}
              onAdd={addToCart}
              onRemove={handleRemoveWithAuth}
              onCheckout={completeSale}
              total={cartTotal}
            />
          )}
          {view === 'INVENTORY' && (
            <InventoryView products={products} user={user} logs={logs} />
          )}
          {view === 'DASHBOARD' && (
            <DashboardView user={user} products={products} logs={logs} isOnline={isOnline} />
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
}