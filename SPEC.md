# Flight Tracker

A TypeScript-based flight search, tracking, and alert system with comprehensive filtering.

## Tech Stack
- **Runtime:** Bun
- **Language:** TypeScript (strict)
- **Framework:** None (CLI + cron-based, no web UI yet)
- **Notifications:** Telegram Bot API (webhook to OpenClaw)

## Architecture

```
src/
├── providers/           # Flight data API adapters
│   ├── amadeus.ts       # Amadeus API (primary - flights, pricing, multi-city)
│   ├── kiwi.ts          # Kiwi/Tequila API (creative routing, multi-city combos)
│   └── types.ts         # Shared provider types
├── search/
│   ├── engine.ts        # Aggregates results across providers, dedupes, ranks
│   ├── filters.ts       # Filter engine: time windows, layover rules, cabin class, etc.
│   └── scoring.ts       # Score/rank flights by user preferences
├── points/
│   ├── calculator.ts    # Map cash fares → points valuations
│   ├── programs.ts      # Transfer partner definitions (Chase UR, Amex MR, etc.)
│   └── types.ts         # Points program types
├── alerts/
│   ├── monitor.ts       # Route monitoring loop / cron handler
│   ├── conditions.ts    # Alert conditions: price drop, availability, threshold
│   └── notify.ts        # Notification dispatcher (Telegram, etc.)
├── config/
│   ├── routes.ts        # Route configuration schema + loader
│   └── types.ts         # Config types
├── cli.ts               # CLI entry point
└── index.ts             # Main exports

config/
├── routes.example.yaml  # Example route configurations
└── programs.yaml        # Points program definitions + valuations

tests/
├── providers/
├── search/
├── points/
└── alerts/
```

## Route Configuration (YAML)

```yaml
routes:
  - name: "STL to London via Toronto"
    type: multi-city
    segments:
      - from: STL
        to: YYZ
        date: "2025-05-04"
        time_window: { depart_after: "06:00", arrive_before: "14:00" }
      - from: YYZ
        to: LHR
        date: "2025-05-05"
        time_window: { depart_after: "18:00" }
    preferences:
      cabin: economy
      max_price_usd: 600
      max_points: 50000
      preferred_airlines: [AC, BA, AA]
      max_layover_hours: 3
      avoid_airports: [ORD]
    alerts:
      price_drop_pct: 10
      price_below_usd: 400
      points_below: 35000
      check_interval: "6h"

  - name: "Spain to London Reset"
    type: one-way
    segments:
      - from: VLC
        to: LHR
        date_range: { start: "2025-08-01", end: "2025-08-15" }
        flexible_days: 3
    preferences:
      cabin: economy
      max_price_usd: 100
      preferred_airlines: [FR, U2, BA]
    alerts:
      price_below_usd: 40
      check_interval: "12h"
```

## Provider Integration

### Amadeus (Primary)
- Flight Offers Search (one-way, round-trip, multi-city)
- Flight Price Analysis
- Airport & City Search
- Free tier: 2,000 calls/month

### Kiwi/Tequila (Secondary)
- Multi-city/nomad search
- Creative routing (finds unusual combos)
- Flexible date search
- Free tier: generous

## Points Programs

Define transfer partners and valuations:
```yaml
programs:
  chase_ur:
    name: "Chase Ultimate Rewards"
    cpp_value: 1.5  # cents per point baseline
    transfer_partners:
      - airline: UA
        name: United MileagePlus
        ratio: 1:1
      - airline: BA
        name: British Airways Avios
        ratio: 1:1
      - airline: AC
        name: Air Canada Aeroplan
        ratio: 1:1
  amex_mr:
    name: "Amex Membership Rewards"
    cpp_value: 1.2
    transfer_partners:
      - airline: BA
        name: British Airways Avios
        ratio: 1:1
      - airline: DL
        name: Delta SkyMiles
        ratio: 1:1
```

## CLI Commands

```bash
# Search flights
flight-tracker search --route "STL to London via Toronto" --date 2025-05-04

# Search with filters
flight-tracker search --from STL --to LHR --date 2025-05-04 --max-price 500 --cabin economy

# Multi-city search
flight-tracker search --multi "STL>YYZ:2025-05-04,YYZ>LHR:2025-05-05"

# Check points value
flight-tracker points --flight "AA716" --date 2025-05-04 --program chase_ur

# Start monitoring
flight-tracker monitor --config routes.yaml

# Run single check (for cron)
flight-tracker check --config routes.yaml --notify telegram

# List watched routes
flight-tracker routes list

# Add a route interactively
flight-tracker routes add
```

## Alert Flow

1. Cron/monitor triggers `check` for each configured route
2. Search engine queries providers, applies filters
3. Compare results against alert conditions (price thresholds, drops, availability)
4. If condition met → dispatch notification via Telegram
5. Log result for historical price tracking

## Phase 1 (MVP)
- [ ] Amadeus provider (search + pricing)
- [ ] Basic search engine with filtering
- [ ] Route config YAML loader
- [ ] CLI search command
- [ ] Telegram notification via webhook

## Phase 2
- [ ] Kiwi/Tequila provider
- [ ] Points calculator
- [ ] Monitor/cron mode
- [ ] Price history tracking
- [ ] Multi-city search optimization

## Phase 3
- [ ] Web dashboard (Next.js)
- [ ] Award flight integration
- [ ] Seat map integration (FlightSeatMap MCP)
- [ ] Browser extension for deal alerts
