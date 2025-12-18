import React from 'react';
import { Wire, Port, WireAlignment } from '../types';

interface Props {
  wires: Wire[];
  drawingWire: { start: Port; end: { x: number; y: number } } | null;
  drawingAlignment: WireAlignment;
  onWireMouseDown: (e: React.PointerEvent, id: string, alignment: WireAlignment) => void;
}

export const WireLayer: React.FC<Props> = ({ wires, drawingWire, drawingAlignment, onWireMouseDown }) => {
  
  // Helper to calculate the SVG path string
  const getWirePath = (s: {x:number, y:number}, e: {x:number, y:number}, alignment: WireAlignment, customPos?: number) => {
    if (alignment === 'horizontal') {
        const midX = customPos ?? (s.x + e.x) / 2;
        // Horizontal -> Vertical -> Horizontal
        return `M ${s.x} ${s.y} L ${midX} ${s.y} L ${midX} ${e.y} L ${e.x} ${e.y}`;
    } else {
        const midY = customPos ?? (s.y + e.y) / 2;
        // Vertical -> Horizontal -> Vertical
        return `M ${s.x} ${s.y} L ${s.x} ${midY} L ${e.x} ${midY} L ${e.x} ${e.y}`;
    }
  };
  
  // Helper to get the middle segment coordinates for the hit area
  const getMiddleSegment = (s: {x:number, y:number}, e: {x:number, y:number}, alignment: WireAlignment, customPos?: number) => {
     if (alignment === 'horizontal') {
        const midX = customPos ?? (s.x + e.x) / 2;
        // The middle segment is vertical
        return { x1: midX, y1: Math.min(s.y, e.y), x2: midX, y2: Math.max(s.y, e.y), isVertical: true };
    } else {
        const midY = customPos ?? (s.y + e.y) / 2;
        // The middle segment is horizontal
        return { x1: Math.min(s.x, e.x), y1: midY, x2: Math.max(s.x, e.x), y2: midY, isVertical: false };
    } 
  };

  return (
    <g>
      {/* Existing Wires */}
      {wires.map((wire) => {
        const midSeg = getMiddleSegment(wire.start, wire.end, wire.alignment, wire.customPos);
        return (
            <g key={wire.id} className="group">
                {/* Visual Wire */}
                <path
                    d={getWirePath(wire.start, wire.end, wire.alignment, wire.customPos)}
                    stroke={wire.isActive ? "#eab308" : "#475569"} // Optional: Gold if active
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`pointer-events-none drop-shadow-sm transition-colors duration-200`}
                />
                
                {/* Interaction Handle (Invisible fat line) */}
                <line
                    x1={midSeg.x1} y1={midSeg.y1}
                    x2={midSeg.x2} y2={midSeg.y2}
                    stroke="transparent"
                    strokeWidth="16"
                    className={`pointer-events-auto transition-colors hover:stroke-blue-400/30 ${midSeg.isVertical ? 'cursor-ew-resize' : 'cursor-ns-resize'}`}
                    onPointerDown={(e) => {
                        e.stopPropagation();
                        onWireMouseDown(e, wire.id, wire.alignment);
                    }}
                />
            </g>
        );
      })}

      {/* Drawing Wire */}
      {drawingWire && (
        <path
          d={getWirePath(drawingWire.start, drawingWire.end, drawingAlignment)}
          stroke="#3b82f6"
          strokeWidth="4"
          fill="none"
          strokeDasharray="5 5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-70 pointer-events-none"
        />
      )}
    </g>
  );
};