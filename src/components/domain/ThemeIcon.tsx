import { Atom, GraduationCap, Landmark, Megaphone, type LucideIcon } from 'lucide-react';

const THEMES: Record<string, [LucideIcon, string]> = { education: [GraduationCap, 'green'], science: [Atom, 'blue'], culture: [Landmark, 'sand'], communication: [Megaphone, 'teal'] };
export function ThemeIcon({ theme }: { theme: string }) {
  const [Icon, tone] = THEMES[theme] ?? THEMES.education;
  return <span className={`icon-box ${tone}`}><Icon size={22} aria-hidden="true" /></span>;
}
