import { lazy, Suspense, useState } from 'react';
import PinGate, { type Unlocked } from './components/PinGate';
import Birthday from './components/Birthday';

// Loaded only after the Christmas code, so its styles never touch the birthday page.
const Christmas = lazy(() => import('./christmas/Christmas'));

const TOKEN_KEY = 'saisai-token';
const SITE_KEY = 'saisai-site';

export default function App() {
  const [session, setSession] = useState<Unlocked | null>(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    return token ? { token, site: sessionStorage.getItem(SITE_KEY) === 'christmas' ? 'christmas' : 'birthday' } : null;
  });

  if (!session) {
    return (
      <PinGate
        onUnlock={(s) => {
          sessionStorage.setItem(TOKEN_KEY, s.token);
          sessionStorage.setItem(SITE_KEY, s.site);
          setSession(s);
        }}
      />
    );
  }

  const onExpired = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(SITE_KEY);
    setSession(null);
  };

  return session.site === 'christmas' ? (
    <Suspense fallback={null}>
      <Christmas token={session.token} onExpired={onExpired} />
    </Suspense>
  ) : (
    <Birthday token={session.token} onExpired={onExpired} />
  );
}
