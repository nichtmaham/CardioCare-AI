/** Overview presentation; state and actions remain in DashboardApp. */
import type { ReactNode } from 'react';
import type { PredictionResult } from '../../../models/PredictionResult';
import type { BMIResult } from '../../../models/BMIResult';
import { initialFormData, healthTips } from '../../../dashboard/config';
import type { Page } from '../../../dashboard/config';
import { summary, disclaimer } from '../dashboardUi';

type Assessment = {
  id: string;
  date: string;
  input: typeof initialFormData;
  result: PredictionResult;
};

interface DashboardOverviewPageProps {
  latest: Assessment | undefined;
  history: Assessment[];
  bmiResult: BMIResult | null;
  records: (data: Assessment[], reports?: boolean) => ReactNode;
  action: (title: string, detail: string, page: Page, icon: string) => ReactNode;
}

export default function DashboardOverviewPage({
  latest, history, bmiResult, records, action
}: DashboardOverviewPageProps) {
  return (
            <div className="page-content fade-in">

              <header className="cc-dashboard-heading">
                <div>
                  <h1>Health Dashboard</h1>
                  <p>
                    Welcome to your heart health overview
                  </p>
                </div>

                <div className="cc-date-label">
                  <i className="fas fa-calendar-alt" />

                  {new Date().toLocaleDateString(
                    undefined,
                    {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    }
                  )}
                </div>
              </header>

              <section className="welcome-banner">
                <div className="banner-content">
                  <span className="banner-label">
                    YOUR HEART HEALTH COMPANION
                  </span>

                  <h2>
                    Take charge of your heart health
                  </h2>

                  <p>
                    Assess your risk, understand your
                    clinical indicators and explore
                    your health information.
                  </p>

                  <a
                    href="#prediction"
                    className="banner-btn"
                  >
                    Start Assessment

                    <i className="fas fa-arrow-right" />
                  </a>
                </div>

                <div
                  className="ecg-illustration"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 300 150">
                    <defs>
                      <pattern
                        id="ecgGrid"
                        width="20"
                        height="20"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M20 0 L0 0 0 20"
                          fill="none"
                          stroke="rgba(255,255,255,.12)"
                          strokeWidth="1"
                        />
                      </pattern>
                    </defs>

                    <rect
                      width="300"
                      height="150"
                      fill="url(#ecgGrid)"
                    />

                    <path
                      className="ecg-line"
                      d="M0 80 H45 L55 65 L65 95
                         L85 80 H105 L125 25
                         L145 125 L165 65
                         L180 80 H220 L230 65
                         L240 80 H300"
                      fill="none"
                      stroke="#55D6D0"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </section>

              {/* Dynamic statistics */}

              <div className="health-summary-grid">
                {summary(
                  'Latest Assessment',
                  latest ? 'Completed' : '—',
                  latest
                    ? new Date(
                        latest.date
                      ).toLocaleDateString()
                    : 'No assessment yet',
                  'fa-heartbeat'
                )}

                {summary(
                  'Body Mass Index',
                  bmiResult
                    ? bmiResult.bmi
                    : '—',
                  bmiResult
                    ? bmiResult.category
                    : 'Not calculated',
                  'fa-weight'
                )}

                {summary(
                  'Total Assessments',
                  history.length,
                  'Saved assessments',
                  'fa-clipboard-check'
                )}

                {summary(
                  'Available Reports',
                  history.length,
                  'Downloadable assessments',
                  'fa-file-medical'
                )}
              </div>

              <h2 className="dashboard-section-heading">
                Quick Actions
              </h2>

              <div className="quick-actions-grid">
                {action(
                  'Heart Risk Assessment',
                  'Run an AI-powered risk screening.',
                  'prediction',
                  'fa-heartbeat'
                )}

                {action(
                  'BMI Calculator',
                  'Calculate your body mass index.',
                  'bmi',
                  'fa-calculator'
                )}

                {action(
                  'Health Reports',
                  'Review and download assessments.',
                  'reports',
                  'fa-file-medical'
                )}
              </div>

              <div className="dashboard-bottom-grid">

                <section className="health-panel">
                  <div className="dashboard-panel-heading">
                    <h3>Recent Assessments</h3>

                    <a
                      className="view-all-link"
                      href="#history"
                    >
                      View All
                      <i className="fas fa-arrow-right" />
                    </a>
                  </div>

                  {records(history.slice(0, 3))}
                </section>

                <section className="health-panel health-tips">
                  <div className="dashboard-panel-heading">
                    <h3>Heart Health Tips</h3>
                  </div>

                  {healthTips.map(tip => (
                    <div
                      className="health-tip-item"
                      key={tip.title}
                    >
                      <i className={`fas ${tip.icon}`} />

                      <div>
                        <h4>{tip.title}</h4>
                        <p>{tip.description}</p>
                      </div>
                    </div>
                  ))}

                  <a
                    href="#guidelines"
                    className="view-all-link"
                  >
                    Explore Guidelines
                    <i className="fas fa-arrow-right" />
                  </a>
                </section>

              </div>

              <div className="dashboard-panel-heading">
                <h3>Latest Clinical Measurements</h3>

                <a
                  className="view-all-link"
                  href="#insights"
                >
                  Health Insights
                  <i className="fas fa-arrow-right" />
                </a>
              </div>

              <p className="cc-muted">
                {latest
                  ? 'Values from your latest submitted assessment.'
                  : 'Complete an assessment to view recorded clinical inputs.'}
              </p>

              <div className="health-summary-grid">
                {summary(
                  'Max Heart Rate',
                  latest
                    ? latest.input.MaxHR
                    : '—',
                  'bpm · Recorded input',
                  'fa-heartbeat'
                )}

                {summary(
                  'Resting Blood Pressure',
                  latest
                    ? latest.input.RestingBP
                    : '—',
                  'mmHg · Recorded input',
                  'fa-heart'
                )}

                {summary(
                  'Cholesterol',
                  latest
                    ? latest.input.Cholesterol
                    : '—',
                  'mg/dL · Recorded input',
                  'fa-tint'
                )}

                {summary(
                  'Age',
                  latest
                    ? latest.input.Age
                    : '—',
                  'Years · Recorded input',
                  'fa-user'
                )}
              </div>

              {disclaimer}
            </div>
  );
}
