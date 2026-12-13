/** Health insights presentation; historical data comes from the parent. */
import type { ReactNode } from 'react';
import type { PredictionResult } from '../../../models/PredictionResult';
import type { BMIResult } from '../../../models/BMIResult';
import { initialFormData } from '../../../dashboard/config';
import TrendChart from '../../TrendChart';
import { heading, summary, disclaimer } from '../dashboardUi';

type Assessment = {
  id: string;
  date: string;
  input: typeof initialFormData;
  result: PredictionResult;
};

interface HealthInsightsPageProps {
  latest: Assessment | undefined;
  history: Assessment[];
  bmiResult: BMIResult | null;
  chronologicalHistory: Assessment[];
  chartLabels: string[];
  records: (data: Assessment[], reports?: boolean) => ReactNode;
  empty: (message: string, icon?: string) => ReactNode;
}

export default function HealthInsightsPage({
  latest, history, bmiResult, chronologicalHistory,
  chartLabels, records, empty
}: HealthInsightsPageProps) {
  return (
            <div className="page-content fade-in">

              {heading(
                'Health Insights',
                'Explore recorded clinical measurements and assessment trends.'
              )}

              {latest ? (
                <>

                  <div className="health-summary-grid">

                    {summary(
                      'Max Heart Rate',
                      latest.input.MaxHR,
                      'bpm · Latest recorded input',
                      'fa-heartbeat'
                    )}

                    {summary(
                      'Resting Blood Pressure',
                      latest.input.RestingBP,
                      'mmHg · Latest recorded input',
                      'fa-heart'
                    )}

                    {summary(
                      'Cholesterol',
                      latest.input.Cholesterol,
                      'mg/dL · Latest recorded input',
                      'fa-tint'
                    )}

                    {summary(
                      'Body Mass Index',
                      bmiResult
                        ? bmiResult.bmi
                        : '—',
                      'Current calculator result',
                      'fa-weight'
                    )}

                  </div>

                  <div className="cc-info-box">
                    <i className="fas fa-info-circle" />

                    Charts display your submitted
                    clinical inputs from up to the
                    twelve most recent assessments.
                    They do not provide a medical diagnosis
                    or establish that a change is healthy
                    or unhealthy.
                  </div>

                  <div className="cc-two cc-chart-grid">

                    <TrendChart
                      title="Resting Blood Pressure"
                      unit="mmHg"
                      color="#287D91"
                      labels={chartLabels}
                      values={
                        chronologicalHistory.map(
                          record =>
                            record.input.RestingBP
                        )
                      }
                    />

                    <TrendChart
                      title="Cholesterol"
                      unit="mg/dL"
                      color="#E5A83B"
                      labels={chartLabels}
                      values={
                        chronologicalHistory.map(
                          record =>
                            record.input.Cholesterol
                        )
                      }
                    />

                    <TrendChart
                      title="Maximum Heart Rate"
                      unit="bpm"
                      color="#2E9D78"
                      labels={chartLabels}
                      values={
                        chronologicalHistory.map(
                          record =>
                            record.input.MaxHR
                        )
                      }
                    />

                    <TrendChart
                      title="ST Depression"
                      unit=""
                      color="#D9534F"
                      labels={chartLabels}
                      values={
                        chronologicalHistory.map(
                          record =>
                            record.input.Oldpeak
                        )
                      }
                    />

                  </div>

                  <section className="health-panel cc-spaced-panel">
                    <div className="dashboard-panel-heading">
                      <h3>Assessment Comparison</h3>

                      <a
                        href="#history"
                        className="view-all-link"
                      >
                        View History
                      </a>
                    </div>

                    {records(history)}
                  </section>

                </>
              ) : (
                <section className="health-panel">
                  {empty(
                    'Complete an assessment to unlock your clinical measurement charts.',
                    'fa-chart-line'
                  )}
                </section>
              )}

              {disclaimer}

            </div>
  );
}
