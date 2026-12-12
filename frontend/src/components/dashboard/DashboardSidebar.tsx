/** Sidebar containing authenticated dashboard navigation and account controls. */
import LogoutButton from '../LogoutButton';
import {navigationItems} from '../../dashboard/config';
import type {Page, Theme} from '../../dashboard/config';
interface Props {
  isOpen: boolean;
  activePage: Page;
  theme: Theme;
  onClose: () => void;
  onToggleTheme: () => void;
  onLogout: () => void;
}
export default function DashboardSidebar({isOpen,activePage,theme,onClose,onToggleTheme,onLogout}: Props) {
  return (
      <aside
        className={`sidebar ${
          isOpen ? 'cc-menu-open' : ''
        }`}
      >
        <div className="sidebar-brand">
          <i className="fas fa-heartbeat" />

          <div>
            <h2>CardioCare AI</h2>
            <span>Heart Health Platform</span>
          </div>
        </div>

        <div className="cc-nav-label">
          WORKSPACE
        </div>

        <nav
          className="sidebar-nav"
          aria-label="Main navigation"
        >
          {navigationItems.map(item => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`sidebar-link ${
                activePage === item.id
                  ? 'active'
                  : ''
              }`}
              aria-current={
                activePage === item.id
                  ? 'page'
                  : undefined
              }
              onClick={() => onClose()}
            >
              <i className={`fas ${item.icon}`} />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

      
<div className="sidebar-bottom">

  <div className="cc-account-actions">

    <div className="cc-account-label">
      ACCOUNT
    </div>

    <button
      className="sidebar-link"
      onClick={onToggleTheme}
      type="button"
    >
      <i
        className={`fas fa-${
          theme === 'light'
            ? 'moon'
            : 'sun'
        }`}
      />

      <span>
        {theme === 'light'
          ? 'Dark Mode'
          : 'Light Mode'}
      </span>
    </button>

    <LogoutButton
      onLogout={onLogout}
    />

  </div>

  <div className="sidebar-footer">
    <i className="fas fa-shield-alt" />

    <span>
      Your health information matters
    </span>
  </div>

</div>

      </aside>
  );
}
