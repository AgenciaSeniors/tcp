// src/components/LoginScreen.tsx
import React, { useState } from 'react';
import { Shield, Lock, User as UserIcon, AlertTriangle } from 'lucide-react';
import { User } from '../types';

interface LoginScreenProps {
  onLogin: (u: User) => void;
}

export const LoginScreen = ({ onLogin }: LoginScreenProps) => {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // En un futuro, esta lógica debería moverse a un hook de autenticación o servicio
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