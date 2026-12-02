import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import type { L10n, Locale } from '@/domain/types';
import { applicant } from './strings/applicant';
import { common } from './strings/common';
import { publicStrings } from './strings/public';
import { resilienceStrings } from './strings/resilience';
import { status } from './strings/status';
import { ui } from './strings/ui';
import { workspace } from './strings/workspace';

const strings = { ...common, ...status, ...publicStrings, ...resilienceStrings, ...applicant, ...workspace, ...ui };
export type Key = keyof typeof strings;
export const LOCALES: Locale[] = ['en', 'fr', 'ar'];
const INDEX: Record<Locale, number> = { en: 0, fr: 1, ar: 2 };
export const isLocale = (v?: string): v is Locale => LOCALES.includes(v as Locale);

function build(locale: Locale) {
  // Latin digits in Arabic keep references and figures consistent across the interface.
  const tag = locale === 'ar' ? 'ar-u-nu-latn' : locale;
  const t = (key: Key, params: Record<string, string | number> = {}) =>
    strings[key][INDEX[locale]].replace(/\{(\w+)\}/g, (_, p: string) => String(params[p] ?? ''));
  return {
    locale, t,
    tr: (value: L10n) => value[locale],
    date: (iso: string) => new Intl.DateTimeFormat(tag, { dateStyle: 'medium' }).format(new Date(iso)),
    dateTime: (iso: string) => new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(new Date(iso)),
    number: (n: number, options?: Intl.NumberFormatOptions) => new Intl.NumberFormat(tag, options).format(n),
    /** Workflow reasons written by the system are translated; human text is kept as written. */
    reason: (text: string) => {
      const key = text.replace('sys:', 'sys.');
      return text.startsWith('sys:') && key in strings ? t(key as Key) : text;
    },
  };
}
type I18n = ReturnType<typeof build>;
const Context = createContext<I18n>(build('en'));
export const useI18n = () => useContext(Context);

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo(() => build(locale), [locale]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.title = value.t('app.name');
  }, [locale, value]);
  return <Context value={value}>{children}</Context>;
}
