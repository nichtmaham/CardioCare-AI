
import React from 'react';
import 'chart.js/auto';
import { Bar, Radar } from 'react-chartjs-2';
import { PredictionResult } from '../models/PredictionResult';

interface ResultViewProps {
  result: PredictionResult | null;
  formData: any;
  theme: string;
  onDownloadReport: () => void;
}

function ResultView({
  result,
  formData,
  theme,
  onDownloadReport
}: ResultViewProps) {

  if (!result) {
    return null;
  }

  const chartTextColor =
    theme === 'dark' ? '#e2e8f0' : '#666';

  return (
    <>
      <div
        className={`result-card fade-in ${
          (result.score ?? 0) >= 50
            ? 'danger'
            : 'safe'
        }`}
      >
        <div className="result-icon">
          <i
            className={`fas fa-${
              result.prediction === '1'
                ? 'exclamation-circle'
                : 'check-circle'
            }`}
          />
        </div>

        <div className="result-content">

          <h3>
            {result.resultText
              .replace('🚨', '')
              .replace('✅', '')
              .trim()}
          </h3>

          <p className="result-timestamp">
            Educational model score, not a diagnosis
            or a calibrated clinical risk estimate.
          </p>

          {result.score !== undefined && (
            <div style={{ margin: '14px 0' }}>
              <strong>{result.score}%</strong>

              <progress
                max={100}
                value={result.score}
                aria-label="Model assessment score"
                style={{
                  display: 'block',
                  width: '100%',
                  accentColor:
                    result.score >= 50
                      ? '#c2410c'
                      : '#008080'
                }}
              />
            </div>
          )}

          <p>
            Seek emergency care for severe or sudden
            chest pain or difficulty breathing.
            Do not use the score to decide whether
            to seek care.
          </p>

          <div className="action-buttons">

            <button
              type="button"
              onClick={onDownloadReport}
              className="download-btn"
            >
              <i className="fas fa-file-pdf" />
              {' '}Download PDF Report
            </button>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('dashboard')
                  ?.scrollIntoView({
                    behavior: 'smooth'
                  })
              }
              className="dashboard-btn"
            >
              <i className="fas fa-chart-bar" />
              {' '}View Dashboard
            </button>

          </div>
        </div>
      </div>

      <div
        id="dashboard"
        className="dashboard fade-in"
      >
        <div className="dashboard-header">

          <h2>
            <i className="fas fa-chart-line" />
            {' '}Your Health Dashboard
          </h2>

          <p className="dashboard-subtitle">
            Overview of your recorded cardiovascular
            health metrics.
          </p>

        </div>

        <div className="dashboard-section">

          <h3 className="section-title">
            <i className="fas fa-microscope" />
            {' '}Detailed Analysis
          </h3>

          <div className="dashboard-grid primary-grid">

            <div className="dashboard-card primary-card">

              <div className="card-header">

                <h4>
                  <i className="fas fa-chart-bar" />
                  {' '}Clinical Measurements
                </h4>

                <p className="card-subtitle">
                  Your recorded values compared
                  with illustrative reference values
                </p>

              </div>

              <Bar
                data={{
                  labels: [
                    'Blood Pressure',
                    'Heart Rate',
                    'Cholesterol'
                  ],

                  datasets: [
                    {
                      label: 'Your Values',

                      data: [
                        formData.RestingBP,
                        formData.MaxHR,
                        formData.Cholesterol
                      ],

                      backgroundColor: '#287D91'
                    },

                    {
                      label: 'Illustrative Reference',

                      data: [
                        120,
                        150,
                        200
                      ],

                      backgroundColor: '#55B8AD'
                    }
                  ]
                }}

                options={{
                  plugins: {
                    legend: {
                      labels: {
                        color: chartTextColor
                      }
                    }
                  },

                  scales: {
                    y: {
                      ticks: {
                        color: chartTextColor
                      }
                    },

                    x: {
                      ticks: {
                        color: chartTextColor
                      }
                    }
                  }
                }}
              />

              <p className="card-subtitle">
                Reference values are illustrative,
                not individualized medical targets.
                The measurements use different units.
              </p>

            </div>

            <div className="dashboard-card secondary-card">

              <div className="card-header">

                <h4>
                  <i className="fas fa-heartbeat" />
                  {' '}Cardiovascular Profile
                </h4>

                <p className="card-subtitle">
                  Illustrative clinical input profile
                </p>

              </div>

              <Radar
                data={{
                  labels: [
                    'Age',
                    'BP Check',
                    'Cholesterol',
                    'Max HR Check',
                    'ST Dep Check'
                  ],

                  datasets: [
                    {
                      label: 'Clinical Inputs',

                      data: [
                        formData.Age,
                        formData.RestingBP / 1.5,
                        formData.Cholesterol / 2,
                        formData.MaxHR / 1.5,
                        formData.Oldpeak * 20
                      ],

                      backgroundColor:
                        'rgba(0, 128, 128, 0.18)',

                      borderColor: '#008080',

                      pointBackgroundColor: '#008080'
                    }
                  ]
                }}

                options={{
                  plugins: {
                    legend: {
                      labels: {
                        color: chartTextColor
                      }
                    }
                  },

                  scales: {
                    r: {
                      ticks: {
                        backdropColor: 'transparent',
                        color: chartTextColor
                      },

                      pointLabels: {
                        color: chartTextColor
                      }
                    }
                  }
                }}
              />

              <p className="card-subtitle">
                Scaled inputs for visualization only.
                This chart is not a clinical risk score.
              </p>

            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default ResultView;
