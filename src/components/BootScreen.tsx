import { useState, useEffect } from 'react';
import { Fingerprint } from 'lucide-react';
import { SecurityLayer } from '../utils/security';

interface BootScreenProps {
  onBootComplete: () => void;
}

export const BootScreen = ({ onBootComplete }: BootScreenProps) => {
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