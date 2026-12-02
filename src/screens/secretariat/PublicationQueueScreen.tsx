import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { approveCall, approveTranslation, returnCall } from '@/data/api';
import type { Call } from '@/domain/types';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { LOCALES, useI18n } from '@/i18n';

export function PublicationQueueScreen() {
  const { t } = useI18n();
  const calls = useDb().calls.filter((c) => c.status === 'governance_review');
  return <Page title={t('nav.publications')}>{calls.length ? calls.map((c) => <PublicationItem key={c.id} call={c} />) : <p className="empty">{t('c.none')}</p>}</Page>;
}

function PublicationItem({ call }: { call: Call }) {
  const { t, locale, dateTime } = useI18n();
  const run = useAction();
  const [reason, setReason] = useState('');
  const { translations, opens_at, closes_at } = call.version;
  return (
    <Section title={translations[locale].title}>
      <p className="help">{t('p.opens')}: {dateTime(opens_at)} · {t('p.closes')}: {dateTime(closes_at)}</p>
      {LOCALES.map((l) => { const x = translations[l]; return (
        <div className="compare" key={l}>
          <div lang={l} dir={l === 'ar' ? 'rtl' : 'ltr'} className="stack"><h3>{x.title}</h3><p>{x.summary}</p><p>{x.criteria}</p><p>{x.terms}</p></div>
          <div><p className="help">{t('s.preview')}: {t(`locale.${l}`)}</p>{x.status === 'approved' ? <p>✓ {t('s.confirmed')}</p> : <Button variant="secondary" onClick={() => run(() => approveTranslation(call.id, l))}>{t('s.confirmLang')}</Button>}</div>
        </div>); })}
      <Field label={t('c.reason')} value={reason} onChange={setReason} />
      <div className="row"><Button onClick={() => run(() => approveCall(call.id), { confirm: true })}>{t('s.publish')}</Button><Button variant="danger" onClick={() => run(() => returnCall(call.id, reason))}>{t('s.return')}</Button></div>
    </Section>
  );
}
