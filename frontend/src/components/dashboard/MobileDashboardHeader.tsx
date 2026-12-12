/** Responsive dashboard navigation trigger. */
interface Props { isOpen: boolean; onToggle: () => void; }
export default function MobileDashboardHeader({isOpen,onToggle}: Props) {
  return (
      <div className="cc-mobile-header">
        <div>
          <i className="fas fa-heartbeat" />
          {' '}CardioCare AI
        </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
          onClick={() =>
            onToggle()
          }
        >
          <i
            className={`fas ${
              isOpen
                ? 'fa-times'
                : 'fa-bars'
            }`}
          />
        </button>
      </div>
  );
}
