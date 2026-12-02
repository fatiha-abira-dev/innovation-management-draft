import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSession } from '@/app/session';
import { Timeline } from '@/components/domain/Timeline';
import { IndicatorsTab } from '@/components/initiative/IndicatorsTab';
import { MilestonesTab } from '@/components/initiative/MilestonesTab';
import { OverviewTab } from '@/components/initiative/OverviewTab';
import { RisksTab } from '@/components/initiative/RisksTab';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Page } from '@/components/ui/Page';
import { StatusTag } from '@/components/ui/StatusTag';
import { Tabs } from '@/components/ui/Tabs';
import { canReadInitiative } from '@/domain/permissions';
import { byId, historyOf } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

type Tab = 'overview' | 'milestones' | 'risks' | 'indicators' | 'history';
export function InitiativeScreen() {
  const { id } = useParams();
  const { t } = useI18n();
  const { view } = useSession();
  const db = useDb();
  const [tab, setTab] = useState<Tab>('overview');
  const i = byId(db.initiatives, id);
  if (!i || !canReadInitiative(view, i, db)) return <NotAvailable />;
  const editable = view === 'programme' && i.status !== 'closed';
  const items: { value: Tab; label: string }[] = (['overview', 'milestones', 'risks', 'indicators'] as const).map((v) => ({ value: v, label: t(`i.${v}`) }));
  // Leadership and applicants see results, not the internal trail.
  if (view === 'programme') items.push({ value: 'history', label: t('c.history') });
  return (
    <Page title={i.title} intro={editable ? undefined : t('i.readOnly')} actions={<StatusTag status={i.status} />}>
      <Tabs label={i.title} value={tab} onChange={setTab} items={items}>
        {tab === 'overview' && <OverviewTab initiative={i} editable={editable} />}
        {tab === 'milestones' && <MilestonesTab id={i.id} editable={editable} />}
        {tab === 'risks' && <RisksTab id={i.id} editable={editable} />}
        {tab === 'indicators' && <IndicatorsTab id={i.id} editable={editable} />}
        {tab === 'history' && <Timeline items={historyOf(db, i.id)} />}
      </Tabs>
    </Page>
  );
}
