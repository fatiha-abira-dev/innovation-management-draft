import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { Tabs } from '@/components/ui/Tabs';
import { requestPublication, saveCall, type CallText } from '@/data/api';
import { byId, historyOf } from '@/domain/selectors';
import type { Call, Locale } from '@/domain/types';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { LOCALES, useI18n } from '@/i18n';

export function CallEditorScreen() {
  const { id } = useParams();
  const call = byId(useDb().calls, id);
  return call?.status === 'draft' ? <CallForm key={call.id} call={call} /> : <NotAvailable />;
}

const LABELS = { title: 'c.title', summary: 'd.summary', criteria: 'p.criteria', terms: 'p.terms' } as const;
function CallForm({ call }: { call: Call }) {
  const { t, locale } = useI18n();
  const { go } = usePath();
  const run = useAction();
  const history = historyOf(useDb(), call.id);
  const returned = history.findLast((h) => h.to_status === 'draft');
  const [tab, setTab] = useState<Locale>(locale);
  const [text, setText] = useState(() => Object.fromEntries(LOCALES.map((l) => { const { title, summary, criteria, terms } = call.version.translations[l]; return [l, { title, summary, criteria, terms }]; })) as Record<Locale, CallText>);
  const [opens, setOpens] = useState(call.version.opens_at.slice(0, 10));
  const [closes, setCloses] = useState(call.version.closes_at.slice(0, 10));
  const iso = (d: string, end = false) => (d ? `${d}T${end ? '23:59:00' : '00:00:00'}.000Z` : '');
  const save = () => saveCall(call.id, text, iso(opens), iso(closes, true));
  return (
    <Page title={t('d.edit')} intro={call.version.translations[locale].title}>
      {returned && <Section tone="attention" title={t('s.return')}><p dir="auto">{returned.reason}</p></Section>}
      <Section>
        <div className="grid-2"><Field type="date" label={`${t('p.opens')} (UTC)`} value={opens} onChange={setOpens} /><Field type="date" label={`${t('p.closes')} (UTC)`} value={closes} onChange={setCloses} /></div>
        <Tabs label={t('app.language')} value={tab} onChange={setTab} items={LOCALES.map((l) => ({ value: l, label: t(`locale.${l}`) }))}>
          {(Object.keys(LABELS) as (keyof CallText)[]).map((k) => <Field key={`${tab}-${k}`} multiline={k !== 'title'} lang={tab} dir={tab === 'ar' ? 'rtl' : 'ltr'} label={t(LABELS[k])} value={text[tab][k]} onChange={(v) => setText({ ...text, [tab]: { ...text[tab], [k]: v } })} />)}
        </Tabs>
        <div className="row"><Button variant="secondary" onClick={() => run(save, { message: 'c.saved' })}>{t('c.save')}</Button><Button onClick={() => run(() => { save(); requestPublication(call.id); }, { confirm: true, then: () => go('programme') })}>{t('d.request')}</Button></div>
      </Section>
    </Page>
  );
}
