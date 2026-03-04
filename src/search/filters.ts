import { FlightOffer } from '../providers/types';

export interface FilterOptions {
  maxPrice?: number;
  maxStops?: number;
  preferredAirlines?: string[];
  avoidAirlines?: string[];
  cabin?: string;
  departAfter?: string; // HH:mm
  departBefore?: string; // HH:mm
  arriveAfter?: string; // HH:mm
  arriveBefore?: string; // HH:mm
  maxDuration?: number; // minutes
  minLayoverHours?: number;
  maxLayoverHours?: number;
}

export function applyFilters(offers: FlightOffer[], options: FilterOptions): FlightOffer[] {
  return offers.filter(offer => {
    // Price filter
    if (options.maxPrice && offer.price.total > options.maxPrice) {
      return false;
    }

    // Stops filter
    if (options.maxStops !== undefined) {
      const totalStops = offer.segments.reduce((sum, seg) => sum + seg.stops, 0);
      if (totalStops > options.maxStops) {
        return false;
      }
    }

    // Cabin filter
    if (options.cabin && offer.cabin !== options.cabin) {
      return false;
    }

    // Airline filters
    if (options.preferredAirlines && options.preferredAirlines.length > 0) {
      if (!options.preferredAirlines.includes(offer.validatingAirline)) {
        return false;
      }
    }

    if (options.avoidAirlines && options.avoidAirlines.length > 0) {
      if (options.avoidAirlines.includes(offer.validatingAirline)) {
        return false;
      }
    }

    // Duration filter
    if (options.maxDuration !== undefined) {
      const totalDuration = offer.segments.reduce((sum, seg) => sum + seg.duration, 0);
      if (totalDuration > options.maxDuration) {
        return false;
      }
    }

    // Time window filters (check first segment for simplicity)
    if (offer.segments.length > 0) {
      const firstSegment = offer.segments[0];
      const depTime = firstSegment.departureTime.split('T')[1]?.slice(0, 5);
      
      if (options.departAfter && depTime && depTime < options.departAfter) {
        return false;
      }
      if (options.departBefore && depTime && depTime > options.departBefore) {
        return false;
      }
    }

    return true;
  });
}

export function sortByPrice(offers: FlightOffer[]): FlightOffer[] {
  return [...offers].sort((a, b) => a.price.total - b.price.total);
}

export function sortByDuration(offers: FlightOffer[]): FlightOffer[] {
  return [...offers].sort((a, b) => {
    const aDur = a.segments.reduce((sum, seg) => sum + seg.duration, 0);
    const bDur = b.segments.reduce((sum, seg) => sum + seg.duration, 0);
    return aDur - bDur;
  });
}
