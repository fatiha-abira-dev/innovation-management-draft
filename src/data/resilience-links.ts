export const RESILIENCE_BASE = 'https://resilience.icesco.org';

export const RESILIENCE_GATEWAYS = {
  dashboards: '/dashboards',
  countries: '/countries',
  superIndex: '/indices/super-index',
  indicators: '/indicators',
  portfolios: '/portfolios',
  observatories: '/observatories',
  analysis: '/explore',
  sdgs: '/sdg',
} as const;

export const resilienceUrl = (path: string) => `${RESILIENCE_BASE}${path}`;
export const countryProfileUrl = (iso3: string) => `${RESILIENCE_BASE}/countries/${iso3.toUpperCase()}`;
