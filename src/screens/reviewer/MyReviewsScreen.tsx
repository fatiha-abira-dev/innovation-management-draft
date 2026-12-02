import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';
import { StatusTag } from '@/components/ui/StatusTag';
import { Section } from '@/components/ui/Section';
import { Table } from '@/components/ui/Table';
import { PERSONA } from '@/domain/permissions';
import { byId, organizationOf } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function MyReviewsScreen() {
  const { t, dateTime } = useI18n();
  const db = useDb();
  const rows = db.review_assignments.filter((a) => a.reviewer_id === PERSONA.reviewer).toReversed();
  const submission = (versionId: string) => byId(db.submissions, byId(db.submission_versions, versionId)!.submission_id)!;
  return (
    <Page title={t('nav.reviews')} intro={t('r.hidden')}>
      <Section><Table caption={t('nav.reviews')} rows={rows} columns={[
        { label: t('c.reference'), cell: (a) => <bdi>{submission(a.submission_version_id).reference}</bdi> },
        { label: t('c.organization'), cell: (a) => <bdi>{organizationOf(db, submission(a.submission_version_id).organization_id).name}</bdi> },
        { label: t('c.status'), cell: (a) => <StatusTag status={a.status} /> },
        { label: t('c.deadline'), cell: (a) => dateTime(a.due_at) },
        { label: t('c.action'), cell: (a) => (['recused', 'replaced'].includes(a.status) ? '—' : <ButtonLink variant="secondary" to={a.status === 'invited' ? `reviews/${a.id}/conflict` : `reviews/${a.id}`}>{t(a.status === 'submitted' ? 'c.open' : 'r.start')}</ButtonLink>) },
      ]} /></Section>
    </Page>
  );
}
