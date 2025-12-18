import React from 'react';
import { ComponentData } from '../types';
import { COMPONENT_LABELS, COMPONENT_UNITS } from '../constants';
import { Trash2, RotateCw } from 'lucide-react';

interface Props {
  component: ComponentData | null;
  onChangeValue: (id: string, value: number) => void;
  onDelete: (id: string) => void;
  onRotate: (id: string) => void;
  onToggleSwitch: (id: string) => void;
}

export const PropertiesPanel: React.FC<Props> = ({ component, onChangeValue, onDelete, onRotate, onToggleSwitch }) => {
  if (!component) return null;

  const unit = COMPONENT_UNITS[component.type];
  const hasValue = component.type !== 'switch';

  return (
    <div className="absolute top-4 right-4 w-64 bg-white/90 backdrop-blur shadow-lg rounded-xl border border-slate-200 p-4 animate-in slide-in-from-right-10 fade-in duration-200 z-30">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-slate-800">{COMPONENT_LABELS[component.type]}</h3>
          <p className="text-xs text-slate-500">ID: {component.id.slice(0, 4)}</p>
        </div>
        <div className="flex gap-1">
             <button
                onClick={() => onRotate(component.id)}
                className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Rotar"
            >
                <RotateCw className="w-4 h-4" />
            </button>
            <button
                onClick={() => onDelete(component.id)}
                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Eliminar"
            >
                <Trash2 className="w-4 h-4" />
            </button>
        </div>
      </div>

      {hasValue && (
        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-600 mb-2">
            Valor ({unit})
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="1"
              max="200"
              value={component.value}
              onChange={(e) => onChangeValue(component.id, Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span className="text-sm font-mono w-12 text-right">{component.value}</span>
          </div>
        </div>
      )}

      {component.type === 'switch' && (
        <div className="mb-4">
            <label className="flex items-center justify-between p-2 border rounded-lg cursor-pointer hover:bg-slate-50">
                <span className="text-sm font-medium text-slate-700">Estado</span>
                <button 
                    onClick={() => onToggleSwitch(component.id)}
                    className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${component.isClosed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                >
                    {component.isClosed ? 'Cerrado' : 'Abierto'}
                </button>
            </label>
        </div>
      )}

      <div className="text-xs text-slate-400 mt-2 pt-2 border-t border-slate-100">
         {component.isActive ? (
             <span className="text-yellow-600 flex items-center gap-1">
                 ● Corriente fluyendo
             </span>
         ) : (
             <span>Inactivo</span>
         )}
      </div>
    </div>
  );
};
