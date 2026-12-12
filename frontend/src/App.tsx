import { useEffect, useState } from 'react';
import Auth from './components/Auth';
import { api } from './controllers/Account';
import DashboardApp from './DashboardApp';

/** Application entry: manages the authenticated/unauthenticated screen only. */
export default function App() {
  const [account, setAccount] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    api('me')
      .then(() => { if (active) setAccount(true); })
      .catch(() => {
        // An expired token should not leave a stale authenticated UI.
        sessionStorage.removeItem('cardiocare-token');
        if (active) setAccount(false);
      })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  if (checking) return <p role="status">Checking account...</p>;
  if (!account) return <Auth onLogin={() => setAccount(true)} />;
  return (
    <DashboardApp
      onLogout={() => {
        sessionStorage.removeItem('cardiocare-token');
        setAccount(false);
      }}
    />
  );
}
