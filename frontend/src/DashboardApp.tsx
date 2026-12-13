
/// <reference types="vite/client" />

import React, {
  useState,
  useEffect,
  useMemo
} from 'react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import {api} from './controllers/Account';
import { PatientInput } from './models/PatientInput';
import { PredictionResult } from './models/PredictionResult';
import { BMIResult } from './models/BMIResult';

import { PredictionController } from './controllers/Predictioncontroller';
import { BMIController } from './controllers/BMIcontroller';
import { ReportController } from './controllers/Reportcontroller';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

type Assessment = {
  id: string;
  date: string;
  input: typeof initialFormData;
  result: PredictionResult;
};

import { initialFormData, getCurrentPage, getInitialTheme } from './dashboard/config';
import type { Page, Theme } from './dashboard/config';
import DashboardSidebar from './components/dashboard/DashboardSidebar';
import GuidelinesPage from './components/dashboard/pages/GuidelinesPage';
import SettingsPage from './components/dashboard/pages/SettingsPage';
import BMIPage from './components/dashboard/pages/BMIPage';
import HeartPredictionPage from './components/dashboard/pages/HeartPredictionPage';
import HealthReportsPage from './components/dashboard/pages/HealthReportsPage';
import PredictionHistoryPage from './components/dashboard/pages/PredictionHistoryPage';
import DashboardOverviewPage from './components/dashboard/pages/DashboardOverviewPage';
import HealthInsightsPage from './components/dashboard/pages/HealthInsightsPage';
import MobileDashboardHeader from './components/dashboard/MobileDashboardHeader';
import './styles/dashboard.css';

export default function DashboardApp({onLogout}:{onLogout:()=>void}) {
  const predictionController = useMemo(
    () => new PredictionController(),
    []
  );

  const bmiController = useMemo(
    () => new BMIController(),
    []
  );

  const reportController = useMemo(
    () => new ReportController(),
    []
  );

  // Application state

  const [theme, setTheme] =
    useState<Theme>(getInitialTheme);

  const [activePage, setActivePage] =
    useState<Page>(getCurrentPage);

  const [mobileMenu, setMobileMenu] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');

  const [notice, setNotice] = useState('');

  const [formData, setFormData] = useState({
    ...initialFormData
  });

  // Assessment state

  const [history, setHistory] =
    useState<Assessment[]>([]);

  useEffect(()=>{api('history').then((rows:any[])=>setHistory(rows.map(r=>({...r,result:new PredictionResult(r.result)})))).catch(e=>setError(e.message));},[]);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [historySearch, setHistorySearch] =
    useState('');

  const [sortOrder, setSortOrder] =
    useState('newest');

  // BMI state

  const [height, setHeight] = useState('');

  const [weight, setWeight] = useState('');

  const [bmiResult, setBmiResult] =
    useState<BMIResult | null>(null);

  // Guidelines state

  const [guidelineCategory, setGuidelineCategory] =
    useState('All');

  const [expandedGuidelines, setExpandedGuidelines] =
    useState<number[]>([]);

  const latest = history[0];

  const selected =
    history.find(item => item.id === selectedId)
    ?? latest;

  const bmiNumber = bmiResult
    ? Number(bmiResult.bmi)
    : null;

  const validBMI =
    bmiNumber !== null &&
    Number.isFinite(bmiNumber) &&
    bmiNumber > 0;

  const bmiCategory =
    !validBMI || bmiNumber === null
      ? -1
      : bmiNumber < 18.5
        ? 0
        : bmiNumber < 25
          ? 1
          : bmiNumber < 30
            ? 2
            : 3;

  const bmiColors = [
    '#4598BE',
    '#2E9D78',
    '#E5A83B',
    '#D9534F'
  ];

  const bmiColor =
    bmiCategory >= 0
      ? bmiColors[bmiCategory]
      : '#94A3B8';

  // Navigation

  useEffect(() => {
    const navigate = () => {
      setActivePage(getCurrentPage());
      setMobileMenu(false);
      window.scrollTo(0, 0);
    };

    window.addEventListener(
      'hashchange',
      navigate
    );

    return () =>
      window.removeEventListener(
        'hashchange',
        navigate
      );
  }, []);

  // Theme preferences

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      theme
    );

    try {
      localStorage.setItem(
        'cardiocare-theme',
        theme
      );
    } catch {
      // Theme continues working without storage.
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme(prev =>
      prev === 'light' ? 'dark' : 'light'
    );

  // Notification timeout

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(
      () => setNotice(''),
      4000
    );

    return () => window.clearTimeout(timeout);
  }, [notice]);

  // Clinical input handling

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]:
        value === ''
          ? NaN
          : Number(value)
    }));
  };

  // Live BMI calculation

  useEffect(() => {
    const h = Number(height);
    const w = Number(weight);

    if (
      Number.isFinite(h) &&
      Number.isFinite(w) &&
      h > 0 &&
      w > 0
    ) {
      try {
        setBmiResult(
          bmiController.calculateBMI(h, w)
        );
      } catch {
        setBmiResult(null);
      }
    } else {
      setBmiResult(null);
    }
  }, [height, weight, bmiController]);

  // Heart prediction

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (loading) return;

    setError('');

    if (
      !Object.values(formData).every(
        Number.isFinite
      )
    ) {
      setError(
        'Please complete all clinical inputs.'
      );
      return;
    }

    setLoading(true);

    const input = { ...formData };

    try {
      const result =
        await predictionController.predict(
          new PatientInput(input)
        );

      const record: Assessment = {
        id: result.id ?? String(Date.now()),
        date: result.date ?? new Date().toISOString(),
        input,
        result
      };

      setHistory(prev => [
        record,
        ...prev
      ]);

      setSelectedId(record.id);

      setNotice(
        'Assessment completed successfully.'
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Prediction failed. Check your Flask server.'
      );
    } finally {
      setLoading(false);
    }
  };

  // PDF report download

  const downloadReport = async (
    record: Assessment | undefined = selected
  ) => {
    if (!record) return;

    try {
      await reportController.createReport(
        new PatientInput(record.input),
        record.result
      );

      setNotice('Report request completed.');

    } catch {
      setNotice(
        'Unable to download the PDF report.'
      );
    }
  };

  // Clear clinical session data

  const clearSessionData = async () => {
    if (loading) return;

    if (
      !window.confirm(
        'Clear all assessment history and reset clinical inputs?'
      )
    ) {
      return;
    }

    try { await api('history','DELETE'); } catch { setNotice('Unable to delete history.'); return; }
    setHistory([]);
    setSelectedId(null);
    setHeight('');
    setWeight('');
    setBmiResult(null);
    setError('');
    setHistorySearch('');

    setFormData({
      ...initialFormData
    });

    setNotice('Assessment history deleted.');
  };

  const resetBMI = () => {
    setHeight('');
    setWeight('');
    setBmiResult(null);
  };

  // History filtering and sorting

  const filteredHistory = useMemo(() => {
    const search =
      historySearch.trim().toLowerCase();

    return [...history]
      .filter(record => {
        const searchable = [
          new Date(record.date).toLocaleString(),
          record.input.Age,
          record.input.RestingBP,
          record.input.Cholesterol,
          record.input.MaxHR
        ].join(' ').toLowerCase();

        return searchable.includes(search);
      })
      .sort((a, b) =>
        sortOrder === 'oldest'
          ? new Date(a.date).getTime() -
            new Date(b.date).getTime()
          : new Date(b.date).getTime() -
            new Date(a.date).getTime()
      );

  }, [history, historySearch, sortOrder]);

  // =============================================
  // UI HELPERS
  // =============================================

  const action = (
    title: string,
    detail: string,
    page: Page,
    icon: string
  ) => (
    <a
      className="cc-action"
      href={`#${page}`}
      onClick={() => setMobileMenu(false)}
    >
      <div className="summary-icon">
        <i
          className={`fas ${icon}`}
          aria-hidden="true"
        />
      </div>

      <h3>{title}</h3>
      <p>{detail}</p>

      <span>
        Open page
        <i className="fas fa-arrow-right" />
      </span>
    </a>
  );

  const empty = (
    message: string,
    icon = 'fa-clipboard-list'
  ) => (
    <div className="empty-state">
      <div className="empty-state-icon">
        <i className={`fas ${icon}`} />
      </div>

      <h4>No assessments yet</h4>

      <p>{message}</p>

      <a
        href="#prediction"
        className="cc-button"
      >
        Start Assessment
      </a>
    </div>
  );

  const records = (
    data: Assessment[],
    reports = false
  ) => (
    data.length > 0 ? (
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
                <td>
                  {new Date(
                    record.date
                  ).toLocaleString()}
                </td>

                <td>{record.input.Age}</td>

                <td>
                  {record.input.RestingBP}
                </td>

                <td>
                  {record.input.Cholesterol}
                </td>

                <td>{record.result.score !== undefined ? `${record.result.score}%` : "—"}</td>
                <td>
                  <div className="cc-table-actions">
                    <button
                      className="cc-button"
                      type="button"
                      onClick={() => {
                        setSelectedId(record.id);
                        window.location.hash =
                          'reports';
                      }}
                    >
                      <i className="fas fa-eye" />
                      View
                    </button>

                    {reports && (
                      <button
                        className="cc-button"
                        type="button"
                        onClick={() =>
                          void downloadReport(record)
                        }
                      >
                        <i className="fas fa-download" />
                        PDF
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      empty(
        'Your completed heart risk assessments will appear here.'
      )
    )
  );

  const chronologicalHistory =
    [...history].reverse().slice(-12);

  const chartLabels =
    chronologicalHistory.map(record =>
      new Date(record.date).toLocaleDateString()
    );

  // =============================================
  // APPLICATION RENDERING
  // =============================================

  return (
    <div className="app-layout">

      

      {/* MOBILE HEADER */}

      <MobileDashboardHeader isOpen={mobileMenu} onToggle={() => setMobileMenu(prev => !prev)} />

      {/* SIDEBAR */}

      <DashboardSidebar
        isOpen={mobileMenu}
        activePage={activePage}
        theme={theme}
        onClose={() => setMobileMenu(false)}
        onToggleTheme={toggleTheme}
        onLogout={onLogout}
      />

      {/* MAIN CONTENT */}

      <main className="main-content">

        <div className="container cc-main">

          {/* =================================
              1. HEALTH DASHBOARD
              ================================= */}

          {activePage === 'dashboard' && (
            <DashboardOverviewPage
              latest={latest}
              history={history}
              bmiResult={bmiResult}
              records={records}
              action={action}
            />
          )}

          {/* =================================
              2. ADVANCED BMI CALCULATOR
              ================================= */}

          {activePage === 'bmi' && (
            <BMIPage
              height={height}
              setHeight={setHeight}
              weight={weight}
              setWeight={setWeight}
              bmiResult={bmiResult}
              bmiNumber={bmiNumber}
              validBMI={validBMI}
              bmiCategory={bmiCategory}
              bmiColors={bmiColors}
              bmiColor={bmiColor}
              resetBMI={resetBMI}
            />
          )}

          {/* =================================
              3. HEART PREDICTION
              ================================= */}

          {activePage === 'prediction' && (
            <HeartPredictionPage
              formData={formData}
              setFormData={setFormData}
              handleChange={handleChange}
              handleSubmit={handleSubmit}
              loading={loading}
              error={error}
              setError={setError}
              latest={latest}
              theme={theme}
              downloadReport={downloadReport}
            />
          )}

          {/* =================================
              4. HEALTH REPORTS
              ================================= */}

          {activePage === 'reports' && (
            <HealthReportsPage
              history={history}
              latest={latest}
              selected={selected}
              setSelectedId={setSelectedId}
              records={records}
              downloadReport={downloadReport}
              theme={theme}
            />
          )}

          {/* =================================
              5. PREDICTION HISTORY
              ================================= */}

          {activePage === 'history' && (
            <PredictionHistoryPage
              history={history}
              filteredHistory={filteredHistory}
              historySearch={historySearch}
              setHistorySearch={setHistorySearch}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
              records={records}
            />
          )}

          {/* =================================
              6. HEALTH INSIGHTS
              ================================= */}

          {activePage === 'insights' && (
            <HealthInsightsPage
              latest={latest}
              history={history}
              bmiResult={bmiResult}
              chronologicalHistory={chronologicalHistory}
              chartLabels={chartLabels}
              records={records}
              empty={empty}
            />
          )}

          {/* =================================
              7. HEALTH GUIDELINES
              ================================= */}

          {activePage === 'guidelines' && (
            <GuidelinesPage
              guidelineCategory={guidelineCategory}
              setGuidelineCategory={setGuidelineCategory}
              expandedGuidelines={expandedGuidelines}
              setExpandedGuidelines={setExpandedGuidelines}
            />
          )}

          {/* =================================
              8. SETTINGS
              ================================= */}

          {activePage === 'settings' && (
            <SettingsPage
              theme={theme}
              setTheme={setTheme}
              assessmentCount={history.length}
              loading={loading}
              clearSessionData={clearSessionData}
            />
          )}

        </div>

        <footer className="cc-footer">
          © 2026 CardioCare AI
          {' · '}
          Educational risk screening platform
        </footer>

      </main>

      {/* NOTIFICATIONS */}

      {notice && (
        <div
          className="cc-toast"
          role="status"
        >
          <i className="fas fa-info-circle" />

          <span>{notice}</span>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotice('')}
          >
            <i className="fas fa-times" />
          </button>
        </div>
      )}

    </div>
  );
}

// =============================================
// COMPLETE ADDITIONAL FRONTEND STYLES
// =============================================