import { getBcp47, type Locale } from '../engine';

const numberFormatters: Record<Locale, Intl.NumberFormat> = {
  tr: new Intl.NumberFormat(getBcp47('tr')),
  en: new Intl.NumberFormat(getBcp47('en')),
};

const percentFormatters: Record<Locale, Intl.NumberFormat> = {
  tr: new Intl.NumberFormat(getBcp47('tr'), {
    style: 'percent',
    maximumFractionDigits: 1,
  }),
  en: new Intl.NumberFormat(getBcp47('en'), {
    style: 'percent',
    maximumFractionDigits: 1,
  }),
};

export function formatNumber(value: number, locale: Locale): string {
  return numberFormatters[locale].format(value);
}

export function formatPercent(percentage: number, locale: Locale): string {
  return percentFormatters[locale].format(percentage / 100);
}
