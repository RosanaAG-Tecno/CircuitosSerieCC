
import React from 'react';
import { ComponentType } from '../types';
import { COMPONENT_LABELS } from '../constants';
import { Zap, Lightbulb, ToggleLeft, Disc, Battery, LayoutList, Cpu } from 'lucide-react';

interface Props {
  onDragStart: (type: ComponentType) => void;
}

const ITEMS: { type: ComponentType; icon: React.ReactNode; color: string }[] = [
  { type: 'battery', icon: <Battery className="w-6 h-6" />, color: 'text-red-500' },
  { type: 'resistor', icon: <div className="w-6 h-6 flex items-center justify-center font-bold text-xs border border-current rounded">Ω</div>, color: 'text-amber-600' },
  { type: 'bulb', icon: <Lightbulb className="w-6 h-6" />, color: 'text-yellow-500' },
  { type: 'switch', icon: <ToggleLeft className="w-6 h-6" />, color: 'text-emerald-600' },
  { type: 'motor', icon: <Disc className="w-6 h-6 animate-spin-slow" />, color: 'text-indigo-600' },
];

export const Sidebar: React.FC<Props> = ({ onDragStart }) => {
  return (
    <div className="w-20 md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 shadow-2xl z-20 text-white">
      <div className="mb-10 flex flex-col items-center gap-1 px-4">
        <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/30">
                <Cpu className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-black hidden md:block uppercase tracking-tighter bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">LaboratorioFre</h1>
        </div>
        <div className="text-[9px] text-indigo-400 font-black uppercase tracking-[0.2em] hidden md:block mt-1">Simulador Circuitos Serie</div>
      </div>

      <div className="flex flex-col w-full px-3 gap-3 overflow-y-auto">
        <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 hidden md:block">Componentes</div>
        {ITEMS.map((item) => (
          <div
            key={item.type}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/react-circuit-type', item.type);
              onDragStart(item.type);
            }}
            className="flex flex-col md:flex-row items-center md:justify-start gap-4 p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700/50 shadow-sm cursor-grab hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-500/50 hover:bg-slate-800 transition-all select-none group active:scale-95"
          >
            <div className={`${item.color} group-hover:scale-110 transition-transform duration-300`}>{item.icon}</div>
            <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors hidden md:block">
              {COMPONENT_LABELS[item.type]}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-auto px-6 text-[10px] text-slate-500 text-center hidden md:block border-t border-slate-800 pt-6 w-full">
        <p className="font-bold text-indigo-400 mb-1 uppercase tracking-tighter">Zona de Diseño</p>
        <p className="leading-relaxed opacity-60">Arrastra elementos al panel central y conecta los bornes para cerrar el circuito.</p>
      </div>
    </div>
  );
};
