
export type ComponentType = 'battery' | 'resistor' | 'bulb' | 'switch' | 'motor';

export interface ComponentData {
  id: string;
  type: ComponentType;
  x: number;
  y: number;
  value: number; // Resistance, Voltage, etc.
  rotation: number; // 0, 90, 180, 270
  isActive: boolean; // For simulation visuals (lit bulb, spinning motor)
  isClosed?: boolean; // Specific for switch
}

export interface Port {
  componentId: string;
  position: 'start' | 'end'; // 'start' is usually left/top, 'end' is right/bottom
  x: number; // Absolute X on canvas
  y: number; // Absolute Y on canvas
}

export type WireAlignment = 'horizontal' | 'vertical';

export interface Wire {
  id: string;
  start: Port;
  end: Port;
  alignment: WireAlignment;
  customPos?: number; // Optional: Override for the middle segment position (X for horiz, Y for vert)
  // Added isActive property for visual simulation
  isActive?: boolean;
}

export interface DragItem {
  type: ComponentType;
}
