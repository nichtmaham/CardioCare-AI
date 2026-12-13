import type { Assessment } from '../../dashboard/assessment';
import EmptyAssessmentState from './EmptyAssessmentState';

/** Reusable assessment records table shared by multiple dashboard pages. */
export default function AssessmentTable({
  data,
  reports = false,
  onView,
  onDownload,
}: {
  data: Assessment[];
  reports?: boolean;
  onView: (id: string) => void;
  onDownload: (record: Assessment) => void | Promise<void>;
}) {
  if (!data.length) {
    return (
      <EmptyAssessmentState message="Your completed heart risk assessments will appear here." />
    );
  }

  return (
    <div className="cc-table-wrap">
      <table className="cc-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Age</th>
            <th>Resting BP</th>
            <th>Cholesterol</th>
            <th>Model score</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {data.map(record => (
            <tr key={record.id}>
              <td>{new Date(record.date).toLocaleString()}</td>
              <td>{record.input.Age}</td>
              <td>{record.input.RestingBP}</td>
              <td>{record.input.Cholesterol}</td>
              <td>{record.result.score !== undefined ? `${record.result.score}%` : '—'}</td>
              <td>
                <div className="cc-table-actions">
                  <button className="cc-button" type="button" onClick={() => onView(record.id)}>
                    <i className="fas fa-eye" /> View
                  </button>
                  {reports && (
                    <button
                      className="cc-button"
                      type="button"
                      onClick={() => { void onDownload(record); }}
                    >
                      <i className="fas fa-download" /> PDF
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
