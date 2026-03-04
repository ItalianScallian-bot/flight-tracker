import { FlightOffer } from '../providers/types';

export interface PointsProgram {
  name: string;
  baseValue: number; // cents per point
  transferPartners: Map<string, number>; // airline code -> ratio
}

const PROGRAMS: Record<string, PointsProgram> = {
  chase_ur: {
    name: 'Chase Ultimate Rewards',
    baseValue: 1.5,
    transferPartners: new Map([
      ['UA', 1],
      ['BA', 1],
      ['AC', 1],
      ['AA', 1],
      ['DL', 1],
    ]),
  },
  amex_mr: {
    name: 'Amex Membership Rewards',
    baseValue: 1.2,
    transferPartners: new Map([
      ['BA', 1],
      ['DL', 1],
      ['AA', 1],
      ['AC', 1],
    ]),
  },
};

export function calculatePointsValue(
  flight: FlightOffer,
  program: string,
  multiplier: number = 1
): { points: number; value: string } | null {
  const prog = PROGRAMS[program];
  if (!prog) {
    return null;
  }

  // Base calculation: price / base value per point
  const basePoints = Math.round((flight.price.total * 100) / (prog.baseValue * multiplier));

  // Find best transfer partner among flight airlines
  const airline = flight.validatingAirline;
  const ratio = prog.transferPartners.get(airline) || 1;
  
  const transferPoints = Math.round(basePoints * ratio);
  const value = `${transferPoints} ${program.toUpperCase()} points`;

  return { points: transferPoints, value };
}

export function comparePointsPrograms(flight: FlightOffer): Record<string, string> {
  const results: Record<string, string> = {};
  
  for (const [programKey] of Object.entries(PROGRAMS)) {
    const calc = calculatePointsValue(flight, programKey);
    if (calc) {
      results[programKey] = calc.value;
    }
  }

  return results;
}

export function getProgram(key: string): PointsProgram | null {
  return PROGRAMS[key] || null;
}

export function listPrograms(): string[] {
  return Object.keys(PROGRAMS);
}
