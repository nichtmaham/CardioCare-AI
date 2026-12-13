/** Shared empty state for history, reports and insights. */
export default function EmptyAssessmentState({
  message,
  icon = 'fa-clipboard-list',
}: {
  message: string;
  icon?: string;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <i className={`fas ${icon}`} />
      </div>
      <h4>No assessments yet</h4>
      <p>{message}</p>
      <a href="#prediction" className="cc-button">
        Start Assessment
      </a>
    </div>
  );
}
