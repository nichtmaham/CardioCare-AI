import { useEffect, useState } from 'react';
import { getCurrentPage, getInitialTheme } from '../dashboard/config';
import type { Page, Theme } from '../dashboard/config';

/** Owns active dashboard route, mobile menu and preferred theme. */
export function useDashboardNavigation() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activePage, setActivePage] = useState<Page>(getCurrentPage);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const navigate = () => {
      setActivePage(getCurrentPage());
      setMobileMenu(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('cardiocare-theme', theme);
    } catch {
      // Continue without persistent storage.
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme(previous => previous === 'light' ? 'dark' : 'light');

  return { theme, setTheme, activePage, mobileMenu, setMobileMenu, toggleTheme };
}
