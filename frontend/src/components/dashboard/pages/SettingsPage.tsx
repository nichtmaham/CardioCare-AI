/** Settings page; account/data operations are owned by DashboardApp. */
import type { Dispatch, SetStateAction } from 'react';
import type { Theme } from '../../../dashboard/config';
import { heading, disclaimer } from '../dashboardUi';

interface SettingsPageProps {
  theme: Theme;
  setTheme: Dispatch<SetStateAction<Theme>>;
  assessmentCount: number;
  loading: boolean;
  clearSessionData: () => Promise<void>;
}

export default function SettingsPage({
  theme, setTheme, assessmentCount, loading, clearSessionData
}: SettingsPageProps) {
  return (
            <div className="page-content fade-in">

              {heading(
                'Settings',
                'Customize your application experience.'
              )}

              <section className="health-panel cc-settings">

                <div className="health-panel-header">
                  <div className="panel-icon">
                    <i className="fas fa-palette" />
                  </div>

                  <div>
                    <h2>Appearance</h2>

                    <p>
                      Choose your preferred application theme.
                    </p>
                  </div>
                </div>

                <div className="cc-theme-options">

                  <button
                    type="button"
                    className={`cc-theme-option ${
                      theme === 'light'
                        ? 'cc-theme-selected'
                        : ''
                    }`}
                    aria-pressed={theme === 'light'}
                    onClick={() => setTheme('light')}
                  >
                    <div className="cc-theme-preview cc-light-preview">
                      <div />
                      <span />
                      <span />
                    </div>

                    <i className="fas fa-sun" />

                    Light Mode
                  </button>

                  <button
                    type="button"
                    className={`cc-theme-option ${
                      theme === 'dark'
                        ? 'cc-theme-selected'
                        : ''
                    }`}
                    aria-pressed={theme === 'dark'}
                    onClick={() => setTheme('dark')}
                  >
                    <div className="cc-theme-preview cc-dark-preview">
                      <div />
                      <span />
                      <span />
                    </div>

                    <i className="fas fa-moon" />

                    Dark Mode
                  </button>

                </div>

                <p className="cc-muted">
                  Your theme preference is saved on
                  this browser.
                </p>

              </section>

              <section className="health-panel cc-settings">

                <div className="health-panel-header">

                  <div className="panel-icon">
                    <i className="fas fa-shield-alt" />
                  </div>

                  <div>
                    <h2>Privacy and Session Data</h2>

                    <p>
                      Manage your saved assessment information.
                    </p>
                  </div>

                </div>

                <div className="cc-setting-row">
                  <div>
                    <strong>Assessment records</strong>

                    <p>
                      Saved in your account database
                    </p>
                  </div>

                  <strong>{assessmentCount}</strong>
                </div>

                <div className="cc-setting-row">
                  <div>
                    <strong>Clinical API</strong>

                    <p>
                      Submitted inputs are sent to the
                      configured prediction service.
                    </p>
                  </div>
                </div>

                <div className="cc-setting-row">
                  <div>
                    <strong>Downloaded reports</strong>

                    <p>
                      PDF files remain on your device
                      after downloading.
                    </p>
                  </div>
                </div>

                <div className="cc-danger-zone">

                  <h3>Delete Assessment History</h3>

                  <p>
                    Remove current assessment history,
                    BMI measurements and clinical inputs
                    from the application.
                    Downloaded PDFs are not deleted.
                  </p>

                  <button
                    type="button"
                    className="cc-button cc-danger-button"
                    disabled={loading}
                    onClick={clearSessionData}
                  >
                    <i className="fas fa-trash-alt" />
                    Delete Assessment History
                  </button>

                </div>

              </section>

              <section className="health-panel cc-settings">

                <div className="health-panel-header">
                  <div className="panel-icon">
                    <i className="fas fa-info-circle" />
                  </div>

                  <div>
                    <h2>About CardioCare AI</h2>
                    <p>Heart Health Platform</p>
                  </div>
                </div>

                <div className="cc-about-brand">
                  <i className="fas fa-heartbeat" />

                  <h2>CardioCare AI</h2>

                  <span>Version 1.0.0</span>
                </div>

                <p>
                  CardioCare AI is an educational
                  healthcare application combining
                  machine learning-based heart disease
                  risk screening, BMI assessment,
                  clinical data visualization and
                  downloadable reports.
                </p>

                {disclaimer}

              </section>

            </div>
  );
}
