
import React from 'react';
import { ComponentData } from '../types';
import { COMPONENT_UNITS } from '../constants';

interface Props {
  data: ComponentData;
  isSelected: boolean;
  onPointerDown: (e: React.PointerEvent) => void;
  onPortDown: (e: React.PointerEvent, position: 'start' | 'end') => void;
  onLabelClick: () => void;
}

export const CircuitComponent: React.FC<Props> = ({ data, isSelected, onPointerDown, onPortDown, onLabelClick }) => {
  const { type, x, y, isActive, isClosed, value, rotation } = data;
  const size = 80;
  const half = size / 2;
  const unit = COMPONENT_UNITS[type] || '';

  const portRadius = 6;

  const renderSymbol = () => {
    switch (type) {
      case 'resistor':
        return (
          <path
            d="M -20 0 L -15 -10 L -5 10 L 5 -10 L 15 10 L 20 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-slate-700"
          />
        );
      case 'battery':
        return (
          <g>
            <line x1="-10" y1="-15" x2="-10" y2="15" stroke="currentColor" strokeWidth="3" className="text-slate-700" />
            <line x1="10" y1="-25" x2="10" y2="25" stroke="currentColor" strokeWidth="3" className="text-red-600" />
            <text x="-25" y="-10" className="text-xs fill-slate-500 font-bold">-</text>
            <text x="20" y="-10" className="text-xs fill-red-500 font-bold">+</text>
          </g>
        );
      case 'bulb':
        return (
          <g className={isActive ? "drop-shadow-[0_0_15px_rgba(250,204,21,0.8)] transition-all duration-300" : "transition-all duration-300"}>
             <circle cx="0" cy="0" r="20" fill={isActive ? "#fef08a" : "white"} stroke="currentColor" strokeWidth="2" className="text-slate-700" />
             <line x1="-12" y1="-12" x2="12" y2="12" stroke="currentColor" strokeWidth="2" className="text-slate-700" />
             <line x1="-12" y1="12" x2="12" y2="-12" stroke="currentColor" strokeWidth="2" className="text-slate-700" />
          </g>
        );
      case 'switch':
        return (
          <g>
            <circle cx="-20" cy="0" r="3" fill="currentColor" className="text-slate-700" />
            <circle cx="20" cy="0" r="3" fill="currentColor" className="text-slate-700" />
            <line 
                x1="-20" y1="0" 
                x2="18" y2={isClosed ? "0" : "-15"} 
                stroke="currentColor" 
                strokeWidth="4" 
                className={`text-slate-800 transition-all duration-300 origin-[-20px_0px]`}
            />
          </g>
        );
      case 'motor':
        return (
             <g>
                <circle cx="0" cy="0" r="20" fill={isActive ? "#bfdbfe" : "white"} stroke="currentColor" strokeWidth="2" className="text-slate-700" />
                <text x="0" y="6" textAnchor="middle" fontSize="18" fontWeight="bold" className="fill-slate-700 font-sans select-none">M</text>
                {isActive && (
                    <g className="animate-spin-slow">
                        <circle cx="0" cy="0" r="24" stroke="#3b82f6" strokeWidth="2" strokeDasharray="6 6" fill="none" className="opacity-60" />
                    </g>
                )}
             </g>
        );
      default:
        return null;
    }
  };

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation})`}
      onPointerDown={(e) => {
        e.stopPropagation(); 
        onPointerDown(e);
      }}
      className="cursor-move group"
    >
        <rect 
            x={-half} 
            y={-half} 
            width={size} 
            height={size} 
            fill="transparent" 
            stroke={isSelected ? "#3b82f6" : "transparent"} 
            strokeWidth="2"
            strokeDasharray="4 2"
            rx="4"
        />

        <line x1={-half} y1="0" x2="-20" y2="0" stroke="#94a3b8" strokeWidth="4" />
        <line x1={half} y1="0" x2="20" y2="0" stroke="#94a3b8" strokeWidth="4" />

        {renderSymbol()}

        <circle
            cx={-half}
            cy="0"
            r={portRadius}
            fill="#fff"
            stroke="#64748b"
            strokeWidth="2"
            className="cursor-crosshair hover:scale-125 transition-transform hover:stroke-blue-500"
            onPointerDown={(e) => {
                e.stopPropagation();
                onPortDown(e, 'start');
            }}
        />
        <circle
            cx={half}
            cy="0"
            r={portRadius}
            fill="#fff"
            stroke="#64748b"
            strokeWidth="2"
            className="cursor-crosshair hover:scale-125 transition-transform hover:stroke-blue-500"
            onPointerDown={(e) => {
                e.stopPropagation();
                onPortDown(e, 'end');
            }}
        />

        {/* Value Label (Interactive) */}
        <g 
            transform={`rotate(-${rotation})`}
            className="cursor-text pointer-events-auto"
            onClick={(e) => {
                e.stopPropagation();
                onLabelClick();
            }}
        >
            <rect 
                x="-30" y={half + 8} width="60" height="24" 
                fill="white" fillOpacity="0.8" rx="4" stroke="#e2e8f0" strokeWidth="1"
                className="group-hover:stroke-blue-300 transition-colors"
            />
            <text 
                x="0" 
                y={half + 25} 
                textAnchor="middle" 
                className="text-base font-bold fill-slate-900 font-sans select-none drop-shadow-sm"
            >
                {type === 'switch' ? (isClosed ? 'ON' : 'OFF') : `${value}${unit}`}
            </text>
        </g>
    </g>
  );
};
