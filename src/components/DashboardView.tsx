import { Lock, BarChart3, AlertTriangle } from 'lucide-react';
import type { User, Product, InventoryLog } from '../types';

interface DashboardViewProps {
  user: User;
  products: Product[];
  logs: InventoryLog[];
  isOnline: boolean;
}

export const DashboardView = ({ user, products, logs, isOnline }: DashboardViewProps) => {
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