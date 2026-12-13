import type { Page } from '../../dashboard/config';

/** Navigational card used in the dashboard overview. */
export default function QuickActionCard({
  title,
  detail,
  page,
  icon,
  onNavigate,
}: {
  title: string;
  detail: string;
  page: Page;
  icon: string;
  onNavigate: () => void;
}) {
  return (
    <a className="cc-action" href={`#${page}`} onClick={onNavigate}>
      <div className="summary-icon">
        <i className={`fas ${icon}`} aria-hidden="true" />
      </div>
      <h3>{title}</h3>
      <p>{detail}</p>
      <span>
        Open page
        <i className="fas fa-arrow-right" />
      </span>
    </a>
  );
}
