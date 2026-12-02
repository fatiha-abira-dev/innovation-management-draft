import { MEMBER_STATES, SDGS } from '@/data/resilience';
import { useI18n, type Key } from '@/i18n';

type Props = {
  selected: number;
  onSelect: (n: number) => void;
  context: string;
  onContext: (iso3: string) => void;
};

export function SdgSelector({ selected, onSelect, context, onContext }: Props) {
  const { t } = useI18n();
  return <>
    <div className="resilience-section-head resilience-reveal">
      <h2>{t('r.sdgTitle')}</h2>
      <label>{t('r.planningContext')}<select value={context} onChange={e => onContext(e.target.value)}>
        <option value="all">{t('r.allMemberStates')}</option>
        {MEMBER_STATES.map(c => <option value={c.iso3} key={c.iso3}>{t(`r.country.${c.iso3}` as Key)}</option>)}
      </select></label>
    </div>
    <div className="sdg-grid" role="radiogroup" aria-label={t('r.sdgEyebrow')}>{SDGS.map(item => <button
      key={item.n} type="button" role="radio" aria-checked={selected === item.n}
      className={`sdg-tile ${selected === item.n ? 'selected' : ''}`}
      style={{ '--sdg': item.color } as React.CSSProperties}
      onClick={() => onSelect(item.n)}>
      <strong>{item.n}</strong><span>{t(`r.sdg.${item.n}` as Key)}</span>
    </button>)}</div>
  </>;
}