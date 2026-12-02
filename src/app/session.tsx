import { createContext, useContext, useState, type ReactNode } from 'react';
import type { View } from '@/domain/types';
import { PERSONA } from '@/domain/permissions';

const KEY = 'innovation-prototype-view';
function initial(): View {
  try {
    const saved = localStorage.getItem(KEY);
    return saved && saved in PERSONA ? (saved as View) : 'visitor';
  } catch { return 'visitor'; }
}
const Context = createContext<{ view: View; setView: (v: View) => void }>({ view: 'visitor', setView: () => {} });
export const useSession = () => useContext(Context);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [view, set] = useState<View>(initial);
  const setView = (v: View) => {
    set(v);
    try { localStorage.setItem(KEY, v); } catch { /* view is kept in memory */ }
  };
  return <Context value={{ view, setView }}>{children}</Context>;
}
