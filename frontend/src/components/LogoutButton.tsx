
import { useState } from 'react';
import { api } from '../controllers/Account';
import './LogoutButton.css';

interface LogoutButtonProps {
  onLogout: () => void;
}

export default function LogoutButton({
  onLogout
}: LogoutButtonProps) {

  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await api('logout', 'POST');
    } catch {
      window.alert(
        'Server logout could not be confirmed. You will be logged out locally.'
      );
    } finally {
      sessionStorage.removeItem('cardiocare-token');
      onLogout();
    }
  }

  return (
    <button
      type="button"
      className="cc-logout-button"
      onClick={handleLogout}
      disabled={loggingOut}
      aria-busy={loggingOut}
    >
      <span
        className="cc-logout-icon"
        aria-hidden="true"
      >
        <i
          className={`fas ${
            loggingOut
              ? 'fa-spinner fa-spin'
              : 'fa-sign-out-alt'
          }`}
        />
      </span>

      <span className="cc-logout-text">
        {loggingOut ? 'Logging out...' : 'Log out'}
      </span>

      {!loggingOut && (
        <i
          className="fas fa-chevron-right cc-logout-arrow"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
