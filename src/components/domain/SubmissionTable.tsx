import type { ReactNode } from 'react';
import { StatusTag } from '@/components/ui/StatusTag';
import { Table } from '@/components/ui/Table';
import { daysBetween, organizationOf, stageSince, titleOf } from '@/domain/selectors';
import type { Submission } from '@/domain/types';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function SubmissionTable({ rows, caption, action }: { rows: Submission[]; caption: string; action: (s: Submission) => ReactNode }) {
  const { t } = useI18n();
  const db = useDb();
  return <Table rows={rows} caption={caption} columns={[
    { label: t('c.title'), cell: (s) => <><strong><bdi>{titleOf(db, s)}</bdi></strong><br /><span className="help"><bdi>{s.reference}</bdi> · <bdi>{organizationOf(db, s.organization_id).name}</bdi></span></> },
    { label: t('s.stage'), cell: (s) => <StatusTag status={s.status} /> },
    { label: t('c.stageAge'), cell: (s) => t('c.days', { n: daysBetween(stageSince(db, s.id)) }) },
    { label: t('c.action'), cell: action },
  ]} />;
}
