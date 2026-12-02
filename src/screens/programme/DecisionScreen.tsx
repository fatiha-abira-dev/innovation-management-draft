import { useParams } from 'react-router-dom';
import { ReviewSummary } from '@/components/domain/ReviewSummary';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { DecisionForm } from '@/components/programme/DecisionForm';
import { Facts } from '@/components/ui/Facts';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { StatusTag } from '@/components/ui/StatusTag';
import { byId, titleOf, versionsOf } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function DecisionScreen() {
  const { id } = useParams();
  const { t } = useI18n();
  const db = useDb();
  const s = byId(db.submissions, id);
  if (!s || s.status !== 'decision') return <NotAvailable />;
  const ids = versionsOf(db, s.id).map((v) => v.id);
  const checks = db.due_diligence.findLast((d) => d.submission_version_id === s.current_version_id);
  const panel = db.panel_records.findLast((p) => ids.includes(p.submission_version_id));
  const items: [string, string][] = [];
  if (panel) { items.push([t('d.minutes'), panel.minutes]); if (panel.dissent) items.push([t('d.dissent'), panel.dissent]); }
  if (checks) items.push([t('d.feasibility'), checks.feasibility], [t('d.risks'), checks.risks], [t('d.resources'), checks.resource_estimate]);
  return (
    <Page title={titleOf(db, s)} intro={<bdi>{s.reference}</bdi>} actions={<StatusTag status={s.status} />}>
      <div className="split"><div className="stack"><Section title={t('d.evidence')}><Facts items={items} /></Section><ReviewSummary submission={s} /></div><DecisionForm submissionId={s.id} /></div>
    </Page>
  );
}
