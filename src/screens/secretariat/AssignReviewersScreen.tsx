import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { StatusTag } from '@/components/ui/StatusTag';
import { Table } from '@/components/ui/Table';
import { assignReviewers, replaceReviewer } from '@/data/api';
import { assignmentsFor, byId, callOf, titleOf } from '@/domain/selectors';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function AssignReviewersScreen() {
  const { id } = useParams();
  const { t } = useI18n();
  const { go } = usePath();
  const db = useDb();
  const run = useAction();
  const [selected, setSelected] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const s = byId(db.submissions, id);
  if (!s || !['assignment', 'review'].includes(s.status)) return <NotAvailable />;
  const assigned = assignmentsFor(db, s.current_version_id);
  const reviewers = db.app_users.filter((u) => u.view === 'reviewer');
  const load = (uid: string) => db.review_assignments.filter((a) => a.reviewer_id === uid && ['invited', 'cleared'].includes(a.status)).length;
  return (
    <Page title={t('s.toAssign')} intro={titleOf(db, s)} actions={<StatusTag status={s.status} />}>
      {s.status === 'assignment' && <p>{t('s.assignText', { n: callOf(db, s).version.min_reviews })}</p>}
      <p className="help">{t('s.simulated')}</p>
      {s.status === 'review' && <Field label={t('c.reason')} value={reason} onChange={setReason} />}
      <Section>
        <Table caption={t('s.toAssign')} rows={reviewers} columns={[
          { label: t('c.person'), cell: (u) => (s.status === 'assignment' ? <Checkbox label={u.display_name} checked={selected.includes(u.id)} disabled={assigned.some((a) => a.reviewer_id === u.id)} onChange={(on) => setSelected(on ? [...selected, u.id] : selected.filter((x) => x !== u.id))} /> : u.display_name) },
          { label: t('s.expertise'), cell: (u) => <bdi>{u.expertise}</bdi> },
          { label: t('s.languages'), cell: (u) => u.languages?.map((l) => t(`locale.${l}`)).join(', ') },
          { label: t('s.load'), cell: (u) => load(u.id) },
          { label: t('c.status'), cell: (u) => {
            const a = assigned.find((x) => x.reviewer_id === u.id);
            if (!a) return '—';
            return <span className="row"><StatusTag status={a.status} />{s.status === 'review' && ['invited', 'cleared'].includes(a.status) && <Button variant="quiet" onClick={() => run(() => replaceReviewer(a.id, reason), { confirm: true })}>{t('s.replace')}</Button>}</span>;
          } },
        ]} />
        {s.status === 'assignment' && <div><Button onClick={() => run(() => assignReviewers(s.id, selected), { then: () => go('secretariat') })}>{t('s.assign')}</Button></div>}
      </Section>
    </Page>
  );
}
