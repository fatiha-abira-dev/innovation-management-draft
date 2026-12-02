import { Facts } from '@/components/ui/Facts';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { StatusTag } from '@/components/ui/StatusTag';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function SignalsScreen() {
  const { t, tr } = useI18n();
  const db = useDb();
  return (
    <Page title={t('nav.signals')}>
      {db.signals.map((s) => <Section key={s.id} title={tr(s.title)}><div><StatusTag status={s.status} /></div><Facts items={[[t('g.observation'), tr(s.observation)], [t('g.interpretation'), tr(s.interpretation)], [t('g.confidence'), t(`level.${s.confidence}`)], [t('i.source'), s.source]]} /></Section>)}
      <h2>{t('g.challenges')}</h2>
      {db.challenges.map((c) => <Section key={c.id} title={tr(c.title)}><p>{tr(c.statement)}</p><div className="row"><StatusTag status={c.status} />{c.call_id && <ButtonLink variant="quiet" to={`calls/${c.call_id}`}>{t('g.linked')}</ButtonLink>}</div></Section>)}
    </Page>
  );
}
