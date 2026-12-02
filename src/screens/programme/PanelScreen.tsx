import { useParams } from 'react-router-dom';
import { AnswersView } from '@/components/domain/AnswersView';
import { ReviewSummary } from '@/components/domain/ReviewSummary';
import { Timeline } from '@/components/domain/Timeline';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { DiligenceForm } from '@/components/programme/DiligenceForm';
import { PanelForm } from '@/components/programme/PanelForm';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { StatusTag } from '@/components/ui/StatusTag';
import { byId, callOf, currentVersion, historyOf, initiativeOf, titleOf } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function PanelScreen() {
  const { id } = useParams();
  const { t } = useI18n();
  const db = useDb();
  const s = byId(db.submissions, id);
  if (!s || s.status === 'draft') return <NotAvailable />;
  const version = currentVersion(db, s);
  const pilot = initiativeOf(db, s.id);
  return (
    <Page title={titleOf(db, s)} intro={<><bdi>{s.reference}</bdi> · {t('c.version', { n: version.number })}</>} actions={<StatusTag status={s.status} />}>
      <div className="split">
        <div className="stack"><ReviewSummary submission={s} /><Section title={t('r.proposal')}><AnswersView version={version} fields={callOf(db, s).version.form_definition} /></Section></div>
        <div className="stack">
          {s.status === 'panel' && <PanelForm key="panel" submissionId={s.id} />}
          {s.status === 'due_diligence' && <DiligenceForm key="dd" submissionId={s.id} />}
          {s.status === 'decision' && <ButtonLink to={`programme/submissions/${s.id}/decision`}>{t('d.toDecision')}</ButtonLink>}
          {pilot && <ButtonLink to={`initiatives/${pilot.id}`}>{t('a.seePilot')}</ButtonLink>}
          <Section title={t('c.history')}><Timeline items={historyOf(db, s.id)} /></Section>
        </div>
      </div>
    </Page>
  );
}
