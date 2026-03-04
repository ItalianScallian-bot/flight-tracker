# ✈️ flight-tracker

**Multi-city flight search, award tracking, and price alerts with customizable filters.**

A TypeScript CLI tool for finding cheap flights across multiple routes with support for:
- Multi-city itineraries
- Complex filtering (time windows, layovers, airlines, cabin class)
- Points valuations (Chase UR, Amex MR, transfer partners)
- Automated price tracking and alerts

## Setup

### 1. Prerequisites
- Node.js 18+ or Bun
- Amadeus API account (free tier available)

### 2. Get an API Key

Sign up at [Amadeus for Developers](https://developers.amadeus.com):
1. Create a free account
2. Create an app
3. Copy your **API Key** and **API Secret**

### 3. Install

```bash
git clone https://github.com/ItalianScallian-bot/flight-tracker.git
cd flight-tracker
npm install
cp .env.example .env
```

### 4. Configure

Edit `.env` and add your Amadeus API key:
```
AMADEUS_API_KEY=your_key_here
```

### 5. Run

```bash
# Single flight search
npx ts-node src/cli.ts search --from STL --to LHR --date 2025-05-04

# With filters
npx ts-node src/cli.ts search --from STL --to LHR --date 2025-05-04 --max-price 500 --cabin economy

# With points valuation
npx ts-node src/cli.ts search --from STL --to LHR --date 2025-05-04 --program chase_ur

# Help
npx ts-node src/cli.ts help
```

## Usage

### Search Flights

```bash
npx ts-node src/cli.ts search --from STL --to LHR --date 2025-05-04
```

**Options:**
- `--from` Origin airport (IATA code)
- `--to` Destination airport (IATA code)
- `--date` Departure date (YYYY-MM-DD)
- `--max-price` Max price in USD
- `--cabin` Cabin class (economy, premium_economy, business, first)
- `--program` Points program (chase_ur, amex_mr)

### View Points Programs

```bash
npx ts-node src/cli.ts points
```

### Monitor Routes (Phase 2)

```bash
npx ts-node src/cli.ts monitor --config routes.yaml
```

## Project Structure

```
src/
├── providers/          # Flight data API adapters (Amadeus, Kiwi)
├── search/            # Search engine, filtering, ranking
├── points/            # Points calculator, program definitions
├── alerts/            # Price tracking, notifications (Telegram, email)
├── config/            # Route configs, settings
└── cli.ts             # Command-line interface
```

## Roadmap

**Phase 1 (MVP)** ✅ In Progress
- Amadeus provider integration
- Basic search with filters
- Points calculator
- CLI interface

**Phase 2** (Q2 2025)
- Kiwi/Tequila provider
- Route monitoring & cron jobs
- Price history tracking
- Telegram/email alerts
- Multi-city optimization

**Phase 3** (Q3 2025)
- Web dashboard (Next.js)
- Award flight integration
- Seat map integration (FlightSeatMap)
- Browser extension

## Development

```bash
# Build
npm run build

# Run tests (coming soon)
npm test

# Watch mode
npm run dev
```

## Contributing

PRs welcome! Areas of contribution:
- Additional flight data providers (Kiwi, Duffel, SerpAPI)
- More points programs
- Notification channels
- Database integration for price history
- Web UI

## License

MIT
