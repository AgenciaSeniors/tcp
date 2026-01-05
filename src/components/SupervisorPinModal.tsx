import { useState } from 'react';
import { Lock } from 'lucide-react';

interface SupervisorPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const SupervisorPinModal = ({ isOpen, onClose, onSuccess }: SupervisorPinModalProps) => {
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