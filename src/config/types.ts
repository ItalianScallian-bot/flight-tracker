export interface RouteSegment {
  from: string;
  to: string;
  date: string;
  time_window?: {
    depart_after?: string;
    depart_before?: string;
    arrive_after?: string;
    arrive_before?: string;
  };
  flexible_days?: number;
}

export interface RoutePreferences {
  cabin?: 'economy' | 'premium_economy' | 'business' | 'first';
  max_price_usd?: number;
  max_points?: number;
  preferred_airlines?: string[];
  avoid_airlines?: string[];
  max_layover_hours?: number;
  min_layover_hours?: number;
  max_duration_hours?: number;
}

export interface RouteAlerts {
  price_drop_pct?: number;
  price_below_usd?: number;
  points_below?: number;
  check_interval?: string; // '6h', '12h', '24h', etc.
  notify_via?: 'telegram' | 'email' | 'both';
}

export interface Route {
  name: string;
  type: 'one-way' | 'round-trip' | 'multi-city';
  segments: RouteSegment[];
  preferences?: RoutePreferences;
  alerts?: RouteAlerts;
  enabled?: boolean;
}

export interface RoutesConfig {
  routes: Route[];
  settings?: {
    amadeus_api_key?: string;
    telegram_chat_id?: string;
    telegram_bot_token?: string;
  };
}
