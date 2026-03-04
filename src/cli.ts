#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import { SearchEngine } from './search/engine';
import { comparePointsPrograms, listPrograms } from './points/calculator';
import { SearchParams } from './providers/types';
import { FilterOptions } from './search/filters';

// Simple CLI argument parser
interface Args {
  command: string;
  from?: string;
  to?: string;
  date?: string;
  'max-price'?: number;
  cabin?: string;
  program?: string;
  config?: string;
  [key: string]: any;
}

function parseArgs(): Args {
  const args = process.argv.slice(2);
  const result: Args = { command: 'help' };

  if (args.length === 0) {
    return result;
  }

  result.command = args[0];

  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const value = args[i + 1];
      if (value && !value.startsWith('--')) {
        result[key] = isNaN(Number(value)) ? value : Number(value);
        i++;
      }
    }
  }

  return result;
}

async function searchCommand(args: Args): Promise<void> {
  if (!args.from || !args.to || !args.date) {
    console.log('Usage: flight-tracker search --from STL --to LHR --date 2025-05-04 [--max-price 500] [--cabin economy] [--program chase_ur]');
    return;
  }

  const apiKey = process.env.AMADEUS_API_KEY || 'demo';
  const engine = new SearchEngine({ apiKey });

  const params: SearchParams = {
    from: args.from,
    to: args.to,
    departDate: args.date,
    passengers: 1,
    cabin: args.cabin || 'economy',
  };

  const filterOptions: FilterOptions = {
    maxPrice: args['max-price'],
    cabin: args.cabin,
  };

  try {
    const flights = await engine.searchFlights(params, filterOptions);

    if (flights.length === 0) {
      console.log('\n❌ No flights found. Check your API key and try again.');
      return;
    }

    console.log('\n📋 Search Results:\n');
    flights.slice(0, 5).forEach((flight, idx) => {
      const segments = flight.segments.map(s => `${s.from}→${s.to}`).join(' ');
      const duration = flight.segments.reduce((sum, s) => sum + s.duration, 0);
      const hours = Math.floor(duration / 60);
      const mins = duration % 60;

      console.log(`${idx + 1}. ${segments}`);
      console.log(`   $${flight.price.total.toFixed(2)} | ${hours}h ${mins}m | ${flight.cabin}`);
      
      if (args.program) {
        const points = comparePointsPrograms(flight);
        if (points[args.program]) {
          console.log(`   ${points[args.program]}`);
        }
      }
      console.log();
    });
  } catch (error) {
    console.error('Search failed:', error);
  }
}

function helpCommand(): void {
  console.log(`
flight-tracker - Multi-city flight search, award tracking, and price alerts

Commands:
  search         Search for flights
  points         Calculate points value
  monitor        Monitor routes for price changes
  routes         Manage watched routes
  help           Show this help message

Examples:
  flight-tracker search --from STL --to LHR --date 2025-05-04
  flight-tracker search --from STL --to LHR --date 2025-05-04 --max-price 500
  flight-tracker search --from STL --to LHR --date 2025-05-04 --program chase_ur
  flight-tracker points --flight "AA716"

Environment:
  AMADEUS_API_KEY    Your Amadeus API key (required for real searches)

Setup:
  1. Sign up at https://developers.amadeus.com
  2. Get your API key and secret
  3. Set AMADEUS_API_KEY environment variable
  4. Run: flight-tracker search --from STL --to LHR --date 2025-05-04
  `);
}

function pointsCommand(): void {
  const programs = listPrograms();
  console.log(`\nAvailable points programs:\n`);
  programs.forEach(p => {
    console.log(`  - ${p}`);
  });
  console.log(`\nUse 'flight-tracker search --program <name>' to see point values for flights\n`);
}

async function main(): Promise<void> {
  const args = parseArgs();

  switch (args.command) {
    case 'search':
      await searchCommand(args);
      break;
    case 'points':
      pointsCommand();
      break;
    case 'monitor':
      console.log('Monitor command coming in Phase 2');
      break;
    case 'routes':
      console.log('Routes command coming in Phase 2');
      break;
    case 'help':
    default:
      helpCommand();
  }
}

main().catch(console.error);
