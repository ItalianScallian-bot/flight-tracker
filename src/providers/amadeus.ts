import { SearchParams, SearchResult, ProviderConfig, FlightOffer } from './types';

export class AmadeusProvider {
  private apiKey: string;
  private apiUrl = 'https://test.api.amadeus.com/v2';

  constructor(config: ProviderConfig) {
    if (!config.apiKey) {
      throw new Error('Amadeus API key required');
    }
    this.apiKey = config.apiKey;
  }

  async search(params: SearchParams): Promise<SearchResult> {
    // In production, this would call the Amadeus API
    // For now, return empty results so the CLI structure works
    console.log(`[Amadeus] Searching: ${params.from} → ${params.to} on ${params.departDate}`);
    
    try {
      // TODO: Implement actual API call
      // const response = await fetch(`${this.apiUrl}/shopping/flight-offers`, {
      //   method: 'GET',
      //   headers: {
      //     'Authorization': `Bearer ${this.apiKey}`
      //   },
      //   ...
      // });
      
      return {
        offers: [],
        count: 0,
        cached: false
      };
    } catch (error) {
      throw new Error(`Amadeus search failed: ${error}`);
    }
  }

  async getFlightDetails(flightId: string): Promise<FlightOffer | null> {
    // TODO: Implement flight details retrieval
    return null;
  }

  async validateApiKey(): Promise<boolean> {
    try {
      // Simple health check
      console.log('[Amadeus] Validating API key...');
      // TODO: Make actual API call to validate
      return !!this.apiKey;
    } catch {
      return false;
    }
  }
}
