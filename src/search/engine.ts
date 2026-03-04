import { AmadeusProvider } from '../providers/amadeus';
import { SearchParams, FlightOffer, ProviderConfig } from '../providers/types';
import { FilterOptions, applyFilters, sortByPrice } from './filters';

export class SearchEngine {
  private amadeus: AmadeusProvider;

  constructor(amadeusConfig: ProviderConfig) {
    this.amadeus = new AmadeusProvider(amadeusConfig);
  }

  async searchFlights(params: SearchParams, filterOptions?: FilterOptions): Promise<FlightOffer[]> {
    try {
      console.log(`\n🔍 Searching flights: ${params.from} → ${params.to}`);
      console.log(`   Date: ${params.departDate}`);
      
      // Query all providers
      const [amadeusResults] = await Promise.all([
        this.amadeus.search(params),
        // TODO: Add Kiwi provider
      ]);

      // Combine and deduplicate
      const allOffers = [
        ...amadeusResults.offers,
      ];

      if (allOffers.length === 0) {
        console.log('   ⚠️  No flights found. Make sure to set AMADEUS_API_KEY in .env');
        return [];
      }

      // Apply filters
      let filtered = allOffers;
      if (filterOptions) {
        filtered = applyFilters(allOffers, filterOptions);
      }

      // Sort by price
      const sorted = sortByPrice(filtered);

      console.log(`   ✅ Found ${sorted.length} flights`);
      return sorted;
    } catch (error) {
      console.error(`Search error: ${error}`);
      throw error;
    }
  }

  async searchMultiCity(segments: Array<{ from: string; to: string; date: string }>, filterOptions?: FilterOptions): Promise<FlightOffer[][]> {
    console.log(`\n🔍 Searching multi-city route...`);
    
    const results: FlightOffer[][] = [];
    
    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      console.log(`   [${i + 1}/${segments.length}] ${segment.from} → ${segment.to} on ${segment.date}`);
      
      const params: SearchParams = {
        from: segment.from,
        to: segment.to,
        departDate: segment.date,
        passengers: 1,
      };

      try {
        const flights = await this.searchFlights(params, filterOptions);
        results.push(flights);
      } catch (error) {
        console.error(`   ❌ Error searching segment ${i + 1}: ${error}`);
        results.push([]);
      }
    }

    return results;
  }
}
