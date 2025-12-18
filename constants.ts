import { ComponentType } from './types';

export const COMPONENT_SIZE = 80;
export const PORT_OFFSET = 40; // Distance from center to port

export const INITIAL_VALUES: Record<ComponentType, number> = {
  battery: 9, // 9V
  resistor: 100, // 100 Ohm
  bulb: 60, // 60W (simplified representation)
  motor: 12, // 12V rating
  switch: 0, // N/A
};

export const COMPONENT_LABELS: Record<ComponentType, string> = {
  battery: 'Batería',
  resistor: 'Resistencia',
  bulb: 'Bombilla',
  switch: 'Interruptor',
  motor: 'Motor',
};

export const COMPONENT_UNITS: Record<ComponentType, string> = {
  battery: 'V',
  resistor: 'Ω',
  bulb: 'W',
  motor: 'rpm', // Visual representation
  switch: '',
};
