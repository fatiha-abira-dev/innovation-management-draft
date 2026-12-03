export const FLAG_EMOJI: Record<string, string> = {
  AFG: '🇦🇫', DZA: '🇩🇿', AZE: '🇦🇿', BHR: '🇧🇭', BGD: '🇧🇩', BEN: '🇧🇯', BRN: '🇧🇳', BFA: '🇧🇫',
  CMR: '🇨🇲', TCD: '🇹🇩', COM: '🇰🇲', CIV: '🇨🇮', DJI: '🇩🇯', EGY: '🇪🇬', GAB: '🇬🇦', GMB: '🇬🇲',
  GIN: '🇬🇳', GNB: '🇬🇼', GUY: '🇬🇾', IDN: '🇮🇩', IRN: '🇮🇷', IRQ: '🇮🇶', JOR: '🇯🇴', KAZ: '🇰🇿',
  KWT: '🇰🇼', KGZ: '🇰🇬', LBN: '🇱🇧', LBY: '🇱🇾', MYS: '🇲🇾', MDV: '🇲🇻', MLI: '🇲🇱', MRT: '🇲🇷',
  MAR: '🇲🇦', NER: '🇳🇪', NGA: '🇳🇬', OMN: '🇴🇲', PAK: '🇵🇰', PSE: '🇵🇸', QAT: '🇶🇦', SAU: '🇸🇦',
  SEN: '🇸🇳', SLE: '🇸🇱', SOM: '🇸🇴', SDN: '🇸🇩', SUR: '🇸🇷', SYR: '🇸🇾', TJK: '🇹🇯', TGO: '🇹🇬',
  TUN: '🇹🇳', UGA: '🇺🇬', ARE: '🇦🇪', UZB: '🇺🇿', YEM: '🇾🇪',
};

export function flagEmoji(iso3: string): string {
  return FLAG_EMOJI[iso3.toUpperCase()] ?? '🏳';
}
