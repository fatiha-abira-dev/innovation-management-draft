import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n';
import '../../styles/AuthLayout.css';

type AuthLayoutProps = {
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
};

// Deterministic procedural artwork. No additional libraries or animation loop.
const points = Array.from({ length: 620 }, (_, i) => {
  const y = 1 - 2 * i / 619;
  const radius = Math.sqrt(Math.max(0, 1 - y * y));
  const angle = i * 2.399963;
  const z = Math.sin(angle) * radius;
  const perspective = 1 / (1 - z * .20);
  return {
    cx: 240 + Math.cos(angle) * radius * 156 * perspective,
    cy: 240 + y * 156 * perspective,
    r: (.55 + (z + 1) * .65) * perspective,
    opacity: .17 + (z + 1) * .36,
    fill: i % 8 === 0 ? '#B7FFDC' : '#76C1F0',
  };
});

const copy = {
  en: { first: 'Ideas without borders.', second: 'Impact without limits.', subtitle: 'Connect. Collaborate. Create the future.', back: 'Back to website', ecosystem: 'A GLOBAL INNOVATION ECOSYSTEM' },
  fr: { first: 'Des idées sans frontières.', second: 'Un impact sans limites.', subtitle: 'Connecter. Collaborer. Créer l’avenir.', back: 'Retour au site', ecosystem: 'UN ÉCOSYSTÈME MONDIAL D’INNOVATION' },
  ar: { first: 'أفكار بلا حدود.', second: 'أثر بلا قيود.', subtitle: 'نتواصل. نتعاون. نصنع المستقبل.', back: 'العودة إلى الموقع', ecosystem: 'منظومة عالمية للابتكار' },
};

export function AuthLayout({ eyebrow, title, description, children }: AuthLayoutProps) {
  const { locale } = useI18n();
  const text = copy[locale as keyof typeof copy] ?? copy.en;
  return (
    <div className="v3-auth-layout" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <aside className="v3-auth-art" aria-label="ICESCO Innovation Hub">
        <div className="v3-auth-top">
          <Link className="v3-auth-brand" to={`/${locale}`} aria-label="ICESCO Innovation Hub">
            <strong>ICESCO</strong><span>INNOVATION HUB</span>
          </Link>
          <Link className="v3-auth-home" to={`/${locale}`}><span aria-hidden="true">{locale === 'ar' ? '→' : '←'}</span> {text.back}</Link>
        </div>
        <div className="v3-auth-visual" aria-hidden="true">
          <svg viewBox="0 0 480 480" focusable="false">
            <defs><radialGradient id="v3-auth-glow"><stop stopColor="#245B8D" stopOpacity=".65"/><stop offset="1" stopColor="#080E19" stopOpacity="0"/></radialGradient></defs>
            <circle cx="240" cy="240" r="235" fill="url(#v3-auth-glow)"/>
            <g className="v3-auth-orbital-system" fill="none" stroke="#A9EDE0" strokeWidth=".8" opacity=".28">
              {[0,1,2,3,4].map(i => <ellipse key={i} cx="240" cy="240" rx="205" ry={57+i*8} transform={`rotate(${i*36} 240 240)`}/>)}
            </g>
            <g className="v3-auth-particles">{points.map((p,i) => <circle key={i} {...p}/>)}</g>
          </svg>
        </div>
        <div className="v3-auth-message">
          <p className="v3-auth-kicker">{text.ecosystem}</p>
          <h2><span>{text.first}</span><em>{text.second}</em></h2>
          <p className="v3-auth-tagline">{text.subtitle}</p>
        </div>
      </aside>
      <main className="v3-auth-form" aria-labelledby="v3-auth-title">
        <div className="v3-auth-content">
          <p className="v3-auth-eyebrow">{eyebrow}</p>
          <h1 id="v3-auth-title">{title}</h1>
          {description && <p className="v3-auth-description">{description}</p>}
          {children}
        </div>
      </main>
    </div>
  );
}
