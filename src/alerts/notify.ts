import { FlightOffer } from '../providers/types';

export interface AlertConfig {
  priceDropPercent?: number;
  priceBelow?: number;
  pointsBelow?: number;
  availabilityChange?: boolean;
}

export interface AlertResult {
  triggered: boolean;
  reason?: string;
  severity: 'info' | 'warning' | 'critical';
}

export class AlertDispatcher {
  async checkAlerts(offer: FlightOffer, baseline: FlightOffer | null, config: AlertConfig): Promise<AlertResult> {
    if (!baseline) {
      // First check, just log as info
      return {
        triggered: true,
        reason: 'Initial price check',
        severity: 'info',
      };
    }

    const priceChange = baseline.price.total - offer.price.total;
    const percentChange = (priceChange / baseline.price.total) * 100;

    // Check price drop percentage
    if (config.priceDropPercent && percentChange >= config.priceDropPercent) {
      return {
        triggered: true,
        reason: `Price dropped ${percentChange.toFixed(1)}%! Was $${baseline.price.total}, now $${offer.price.total}`,
        severity: percentChange > 20 ? 'critical' : 'warning',
      };
    }

    // Check price threshold
    if (config.priceBelow && offer.price.total < config.priceBelow) {
      return {
        triggered: true,
        reason: `Price below threshold: $${offer.price.total} < $${config.priceBelow}`,
        severity: 'warning',
      };
    }

    return {
      triggered: false,
      severity: 'info',
    };
  }

  async sendTelegram(message: string, chatId?: string): Promise<boolean> {
    // Stub for Telegram notification
    console.log(`📱 [Telegram] ${message}`);
    if (chatId) {
      console.log(`   Chat ID: ${chatId}`);
    }
    // TODO: Implement actual Telegram API call via webhook
    return true;
  }

  async sendEmail(message: string, to: string): Promise<boolean> {
    // Stub for email notification
    console.log(`📧 [Email] ${message} → ${to}`);
    // TODO: Implement email sending
    return true;
  }

  formatAlert(offer: FlightOffer, alert: AlertResult): string {
    const segments = offer.segments.map(seg => `${seg.from}->${seg.to}`).join(' ');
    return `
✈️  ${alert.reason || 'Flight Alert'}
${segments} | $${offer.price.total} | ${offer.cabin}
    `.trim();
  }
}
