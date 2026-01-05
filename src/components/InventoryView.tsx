import { Package, EyeOff } from 'lucide-react';
import type { Product, User, InventoryLog } from '../types';

interface InventoryViewProps {
  products: Product[];
  user: User;
  logs: InventoryLog[];
}

export const InventoryView = ({ products, user, logs }: InventoryViewProps) => (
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