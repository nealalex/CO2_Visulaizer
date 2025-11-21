import { DataPoint, PhaseState } from '../types';

// Constants for CO2
const R = 8.31446; // J/(mol K)
const Tc = 304.13; // Critical Temperature (K)
const Pc = 73.77e5; // Critical Pressure (Pa) - 73.77 bar
const Omega = 0.22394; // Acentric factor
const M = 0.04401; // Molar mass (kg/mol)

/**
 * Solves the cubic equation for Z (Compressibility Factor)
 * Z^3 - (1-B)Z^2 + (A - 3B^2 - 2B)Z - (AB - B^2 - B^3) = 0
 */
function solveCubic(A: number, B: number): number[] {
  const a1 = -(1 - B);
  const a2 = A - 3 * B * B - 2 * B;
  const a3 = -(A * B - B * B - B * B * B);

  const Q = (3 * a2 - a1 * a1) / 9;
  const R_val = (9 * a1 * a2 - 27 * a3 - 2 * a1 * a1 * a1) / 54;
  const D = Q * Q * Q + R_val * R_val; // Discriminant

  if (D > 0) {
    // One real root
    const S = Math.cbrt(R_val + Math.sqrt(D));
    const T = Math.cbrt(R_val - Math.sqrt(D));
    return [S + T - a1 / 3];
  } else {
    // Three real roots
    const theta = Math.acos(R_val / Math.sqrt(-(Q * Q * Q)));
    const z1 = 2 * Math.sqrt(-Q) * Math.cos(theta / 3) - a1 / 3;
    const z2 = 2 * Math.sqrt(-Q) * Math.cos((theta + 2 * Math.PI) / 3) - a1 / 3;
    const z3 = 2 * Math.sqrt(-Q) * Math.cos((theta + 4 * Math.PI) / 3) - a1 / 3;
    return [z1, z2, z3].sort((a, b) => a - b); // Sort ascending
  }
}

export const calculateCO2Density = (temperatureK: number, pressureBar: number): number => {
  const P = pressureBar * 1e5; // Convert bar to Pa
  const T = temperatureK;

  const Tr = T / Tc;
  const Pr = P / Pc;

  // Peng-Robinson parameters
  const kappa = 0.37464 + 1.54226 * Omega - 0.26992 * Omega * Omega;
  const alpha = Math.pow(1 + kappa * (1 - Math.sqrt(Tr)), 2);

  const a = (0.45724 * R * R * Tc * Tc * alpha) / Pc;
  const b = (0.07780 * R * Tc) / Pc;

  const A = (a * P) / (R * R * T * T);
  const B = (b * P) / (R * T);

  const roots = solveCubic(A, B);
  
  let Z = 0;

  if (roots.length === 1) {
    Z = roots[0];
  } else {
    // 3 roots: usually smallest is liquid-like, largest is gas-like
    // We need to decide based on Gibbs free energy to be perfectly accurate phase transitions,
    // but for simple plotting:
    // If P > Pc (supercritical/dense phase), we usually track the denser root if T is low, 
    // but actually, in the 3-root region (subcritical T, transition P), we have vapor and liquid.
    // We need to determine which phase is stable.
    
    // Heuristic for visualization without full Gibbs minimization:
    // If T < Tc and we are at low pressure, Gas (largest Z).
    // If T < Tc and high pressure, Liquid (smallest Z).
    // The transition happens roughly at saturation pressure.
    // For this simplified visualizer, we will assume the user wants the stable phase.
    // A simple check for stability is fugacity, but let's use a simpler heuristic for this demo:
    // We'll check if we are "likely" liquid or gas based on a rough Saturation Pressure approximation (Antoine eqn).
    
    // Antoine for CO2 (approximate)
    // log10(P_sat [bar]) = A - B / (T + C)
    const Ant_A = 6.81228;
    const Ant_B = 1301.679;
    const Ant_C = -3.494;
    const logPsat = Ant_A - Ant_B / (T + Ant_C);
    const Psat = Math.pow(10, logPsat); // bar

    if (pressureBar < Psat) {
      Z = roots[roots.length - 1]; // Gas (largest volume -> largest Z)
    } else {
      Z = roots[0]; // Liquid (smallest volume -> smallest Z)
    }
  }

  if (Z <= 0) Z = 1.0; // Fallback safety

  const Vm = (Z * R * T) / P; // Molar volume m3/mol
  const rho = M / Vm; // kg/m3

  return rho;
};

export const generateIsotherm = (temperature: number): DataPoint[] => {
  const data: DataPoint[] = [];
  const steps = 100;
  const minP = 1;
  const maxP = 600;
  const stepSize = (maxP - minP) / steps;

  for (let i = 0; i <= steps; i++) {
    const p = minP + i * stepSize;
    const density = calculateCO2Density(temperature, p);
    // Specific Volume is the inverse of density (m^3 / kg)
    const volume = density > 0 ? 1 / density : 0;
    
    let phase: 'gas' | 'liquid' | 'supercritical' = 'gas';
    if (temperature > Tc) phase = 'supercritical';
    else if (density > 400) phase = 'liquid'; // Rough threshold for visualization color
    
    data.push({
      pressure: Number(p.toFixed(1)),
      density: Number(density.toFixed(2)),
      volume: Number(volume.toFixed(5)),
      phase
    });
  }
  return data;
};

export const getPhaseDescription = (T: number, P: number): PhaseState => {
    if (T > Tc && P > Pc / 1e5) return PhaseState.Supercritical;
    // Simple check without complex saturation logic for the label
    if (T > Tc) return PhaseState.Gas; // Technically Supercritical Gas if P < Pc
    
    const rho = calculateCO2Density(T, P);
    return rho > 300 ? PhaseState.Liquid : PhaseState.Gas;
}