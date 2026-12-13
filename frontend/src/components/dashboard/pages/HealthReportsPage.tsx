/** Assessment reports presentation. Parent retains persistence and PDF actions. */
import type { ReactNode, Dispatch, SetStateAction } from 'react';
import type { PredictionResult } from '../../../models/PredictionResult';
import { initialFormData } from '../../../dashboard/config';

type Assessment = {
  id: string;
  date: string;
  input: typeof initialFormData;
  result: PredictionResult;
};

type RecordRenderer = (data: Assessment[], reports?: boolean) => ReactNode;
import ResultView from '../../ResultView';
import type { Theme } from '../../../dashboard/config';
import { heading, summary, disclaimer } from '../dashboardUi';

interface HealthReportsPageProps {
  history: Assessment[];
  latest: Assessment | undefined;
  selected: Assessment | undefined;
  setSelectedId: Dispatch<SetStateAction<string | null>>;
  records: RecordRenderer;
  downloadReport: (record?: Assessment) => Promise<void>;
  theme: Theme;
}

export default function HealthReportsPage({
  history, latest, selected, setSelectedId, records,
  downloadReport, theme
}: HealthReportsPageProps) {
  return (
            <div className="page-content fade-in">

              {heading(
                'My Health Reports',
                'Review and download your clinical assessment reports.'
              )}

              <div className="health-summary-grid">
                {summary(
                  'Available Reports',
                  history.length,
                  'Saved assessments',
                  'fa-file-medical'
                )}

                {summary(
                  'Latest Assessment',
                  latest
                    ? new Date(
                        latest.date
                      ).toLocaleDateString()
                    : '—',
                  'Most recent assessment',
                  'fa-calendar-check'
                )}

                {summary(
                  'Report Format',
                  'PDF',
                  'Downloadable report',
                  'fa-file-pdf'
                )}

                {summary(
                  'Data Storage',
                  'Session',
                  'Temporary records',
                  'fa-shield-alt'
                )}
              </div>

              <section className="health-panel">

                <div className="dashboard-panel-heading">
                  <h3>Available Health Reports</h3>

                  <span className="cc-muted">
                    {history.length} report(s)
                  </span>
                </div>

                {records(history, true)}

              </section>

              {selected && (
                <section className="cc-result">

                  <div className="dashboard-panel-heading">
                    <h3>Report Preview</h3>

                    <select
                      aria-label="Select assessment"
                      className="cc-report-select"
                      value={selected.id}
                      onChange={e =>
                        setSelectedId(
                          e.target.value
                        )
                      }
                    >
                      {history.map(record => (
                        <option
                          value={record.id}
                          key={record.id}
                        >
                          {new Date(
                            record.date
                          ).toLocaleString()}
                        </option>
                      ))}
                    </select>
                  </div>

                  <ResultView
                    result={selected.result}
                    formData={selected.input}
                    theme={theme}
                    onDownloadReport={() =>
                      downloadReport(selected)
                    }
                  />

                </section>
              )}

              {disclaimer}

            </div>
  );
}
