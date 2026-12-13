/** Heart prediction presentation; API calls and state remain in DashboardApp. */
import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from 'react';
import PredictionForm from '../../PredictionForm';
import ResultView from '../../ResultView';
import { initialFormData } from '../../../dashboard/config';
import type { Theme } from '../../../dashboard/config';
import type { PredictionResult } from '../../../models/PredictionResult';
import { heading, disclaimer } from '../dashboardUi';

type PatientForm = typeof initialFormData;
type Assessment = {
  id: string;
  date: string;
  input: PatientForm;
  result: PredictionResult;
};

interface HeartPredictionPageProps {
  formData: PatientForm;
  setFormData: Dispatch<SetStateAction<PatientForm>>;
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleSubmit: (e: FormEvent) => Promise<void>;
  loading: boolean;
  error: string;
  setError: Dispatch<SetStateAction<string>>;
  latest: Assessment | undefined;
  theme: Theme;
  downloadReport: (record?: Assessment) => Promise<void>;
}

export default function HeartPredictionPage({
  formData, setFormData, handleChange, handleSubmit, loading,
  error, setError, latest, theme, downloadReport
}: HeartPredictionPageProps) {
  return (
            <div className="page-content fade-in">

              {heading(
                'Heart Disease Risk Assessment',
                'AI-powered screening using clinical information.'
              )}

              <div className="cc-step-grid">
                {[
                  ['1', 'Enter Information'],
                  ['2', 'Run Assessment'],
                  ['3', 'Review Result']
                ].map(([number, title]) => (
                  <div
                    className="cc-step"
                    key={number}
                  >
                    <span>{number}</span>
                    <strong>{title}</strong>
                  </div>
                ))}
              </div>

              {disclaimer}

              <section className="health-panel">

                <div className="health-panel-header">
                  <div className="panel-icon">
                    <i className="fas fa-heartbeat" />
                  </div>

                  <div>
                    <h2>Clinical Information</h2>

                    <p>
                      Complete all eleven clinical parameters.
                    </p>
                  </div>
                </div>

                <div className="cc-info-box">
                  <i className="fas fa-info-circle" />

                  Initial values are examples.
                  Replace them with actual clinical
                  information before running an assessment.
                </div>

                <PredictionForm
                  formData={formData}
                  onChange={handleChange}
                  onSubmit={handleSubmit}
                  loading={loading}
                />

                {error && (
                  <div
                    role="alert"
                    className="cc-error-box"
                  >
                    <i className="fas fa-exclamation-circle" />
                    {error}
                  </div>
                )}

                {loading && (
                  <div
                    className="cc-loading"
                    role="status"
                  >
                    <div className="cc-spinner" />
                    Processing clinical information...
                  </div>
                )}

                <button
                  type="button"
                  className="cc-button cc-outline-button"
                  disabled={loading}
                  onClick={() => {
                    setFormData({
                      ...initialFormData
                    });
                    setError('');
                  }}
                >
                  <i className="fas fa-redo" />
                  Restore Example Inputs
                </button>

              </section>

              {latest ? (
                <section className="cc-result">

                  <div className="dashboard-panel-heading">
                    <h3>Latest Assessment Result</h3>

                    <span className="cc-muted">
                      {new Date(
                        latest.date
                      ).toLocaleString()}
                    </span>
                  </div>

                  <p className="cc-muted">
                    This result corresponds to the
                    submitted clinical inputs, not
                    subsequent edits to the form.
                  </p>

                  <ResultView
                    result={latest.result}
                    formData={latest.input}
                    theme={theme}
                    onDownloadReport={() =>
                      downloadReport(latest)
                    }
                  />

                  <div className="cc-result-actions">
                    <a
                      href="#reports"
                      className="cc-button"
                    >
                      View Health Reports
                    </a>

                    <a
                      href="#insights"
                      className="cc-button cc-outline-button"
                    >
                      View Health Insights
                    </a>
                  </div>
                </section>
              ) : (
                <section className="health-panel cc-spaced-panel">
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      <i className="fas fa-heartbeat" />
                    </div>

                    <h4>Assessment Result</h4>

                    <p>
                      Your prediction result will appear
                      here after a successful assessment.
                    </p>
                  </div>
                </section>
              )}

            </div>
  );
}
