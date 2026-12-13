
import { useEffect, useState } from 'react';
import Auth from './components/Auth';
import LandingPage from './components/LandingPage';
import { api } from './controllers/Account';
import DashboardApp from './DashboardApp';

type GuestScreen = 'landing' | 'login' | 'signup';

/** Main application: authentication and navigation. */
export default function App() {
  const [account, setAccount] = useState(false);
  const [checking, setChecking] = useState(true);
  const [guestScreen, setGuestScreen] =
    useState<GuestScreen>('landing');

  useEffect(() => {
    let active = true;

    api('me')
      .then(() => {
        if (active) setAccount(true);
      })
      .catch(() => {
        sessionStorage.removeItem('cardiocare-token');

        if (active) setAccount(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (checking) {
    return <p role="status">Checking account...</p>;
  }

  // Authenticated users go directly to the dashboard.
  if (account) {
    return (
      <DashboardApp
        onLogout={() => {
          sessionStorage.removeItem('cardiocare-token');
          setAccount(false);
          setGuestScreen('landing');
        }}
      />
    );
  }

  // Visitors first see the landing page.
  if (guestScreen === 'landing') {
    return (
      <LandingPage
        onLogin={() => setGuestScreen('login')}
        onSignup={() => setGuestScreen('signup')}
      />
    );
  }

  // Login and signup screens.
  return (
    <>
      {/* Compact Home button in the top-right corner */}
      <div
        style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          zIndex: 1000,
        }}
      >
        <button
          type="button"
          aria-label="Back to home"
          title="Back to home"
          onClick={() => setGuestScreen('landing')}
          style={{
            width: '44px',
            height: '44px',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#ffffff',
            color: '#087c7b',
            border: '1px solid #b8dfd8',
            borderRadius: '12px',
            cursor: 'pointer',
            boxShadow: '0 5px 16px rgba(0,0,0,0.08)',
          }}
        >
          <i
            className="fas fa-home"
            aria-hidden="true"
            style={{ fontSize: '19px' }}
          />
        </button>
      </div>

      <Auth
        key={guestScreen}
        initialMode={guestScreen}
        onLogin={() => setAccount(true)}
      />
    </>
  );
}
