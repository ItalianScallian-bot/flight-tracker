export interface FlightSegment {
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: number; // minutes
  stops: number;
}

export interface FlightOffer {
  id: string;
  source: 'amadeus' | 'kiwi';
  segments: FlightSegment[];
  price: {
    total: number;
    currency: string;
    base: number;
    fees: number;
    taxes: number;
  };
  validatingAirline: string;
  cabin: 'economy' | 'premium_economy' | 'business' | 'first';
  bestPrice: boolean;
}

export interface SearchParams {
  from: string;
  to: string;
  departDate: string;
  returnDate?: string;
  passengers: number;
  cabin?: string;
  nonStop?: boolean;
}

export interface ProviderConfig {
  apiKey: string;
  apiUrl?: string;
}

export interface SearchResult {
  offers: FlightOffer[];
  count: number;
  cached: boolean;
}
