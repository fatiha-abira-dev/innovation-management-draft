import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LocaleShell } from './LocaleShell';
import { routes } from './routes';
import { SessionProvider } from './session';

export function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/en" replace />} />
          <Route path="/:locale" element={<LocaleShell />}>{routes}</Route>
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
