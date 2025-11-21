export interface DataPoint {
  pressure: number; // bar
  density: number; // kg/m3
  volume: number; // m3/kg (Specific Volume)
  phase: 'gas' | 'liquid' | 'supercritical';
}

export interface ThermodynamicState {
  temperature: number; // Kelvin
  minPressure: number; // bar
  maxPressure: number; // bar
}

export enum PhaseState {
  Gas = 'Gas',
  Liquid = 'Liquid',
  Supercritical = 'Supercritical Fluid',
  Transition = 'Phase Transition Area'
}