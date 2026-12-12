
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
import LogoutButton from './components/LogoutButton';
import PredictionForm from './components/PredictionForm';
import ResultView from './components/ResultView';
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

// =============================================
// TYPES
// =============================================

type Page =
  | 'dashboard'
  | 'bmi'
  | 'prediction'
  | 'reports'
  | 'history'
  | 'insights'
  | 'guidelines'
  | 'settings';

const initialFormData = {
  Age: 50,
  Sex: 1,
  ChestPainType: 0,
  RestingBP: 120,
  Cholesterol: 200,
  FastingBS: 0,
  RestingECG: 0,
  MaxHR: 150,
  ExerciseAngina: 0,
  Oldpeak: 0.0,
  ST_Slope: 1
};

type Assessment = {
  id: string;
  date: string;
  input: typeof initialFormData;
  result: PredictionResult;
};

type Theme = 'light' | 'dark';

const navigationItems: {
  id: Page;
  label: string;
  icon: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'fa-home'
  },
  {
    id: 'bmi',
    label: 'BMI Calculator',
    icon: 'fa-calculator'
  },
  {
    id: 'prediction',
    label: 'Heart Prediction',
    icon: 'fa-heartbeat'
  },
  {
    id: 'reports',
    label: 'My Health Reports',
    icon: 'fa-file-medical'
  },
  {
    id: 'history',
    label: 'Prediction History',
    icon: 'fa-history'
  },
  {
    id: 'insights',
    label: 'Health Insights',
    icon: 'fa-chart-line'
  },
  {
    id: 'guidelines',
    label: 'Health Guidelines',
    icon: 'fa-book-medical'
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'fa-cog'
  }
];

function getCurrentPage(): Page {
  const hash = window.location.hash.slice(1);

  return navigationItems.some(
    item => item.id === hash
  )
    ? (hash as Page)
    : 'dashboard';
}

function getInitialTheme(): Theme {
  try {
    return localStorage.getItem('cardiocare-theme') === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

// =============================================
// HEALTH GUIDELINES
// =============================================

const guidelines = [
  {
    id: 1,
    category: 'Nutrition',
    icon: 'fa-apple-alt',
    title: 'Heart-Healthy Nutrition',
    description:
      'Support cardiovascular health through balanced nutrition.',
    details: [
      'Include vegetables, fruits and whole grains in your meals.',
      'Choose suitable sources of protein and unsaturated fats.',
      'Discuss sodium and dietary requirements with your clinician.',
      'Follow individualized dietary advice when you have a medical condition.'
    ]
  },
  {
    id: 2,
    category: 'Lifestyle',
    icon: 'fa-walking',
    title: 'Physical Activity',
    description:
      'Maintain a suitable and consistent physical activity routine.',
    details: [
      'Discuss an appropriate activity level with your healthcare professional.',
      'Increase physical activity gradually when appropriate.',
      'Avoid exercising through unexplained chest pain or severe breathlessness.',
      'Choose activities suitable for your health and mobility.'
    ]
  },
  {
    id: 3,
    category: 'Prevention',
    icon: 'fa-stethoscope',
    title: 'Regular Health Checkups',
    description:
      'Monitor cardiovascular risk factors through professional care.',
    details: [
      'Discuss blood pressure and cholesterol screening with your doctor.',
      'Keep a record of relevant clinical measurements.',
      'Attend recommended follow-up appointments.',
      'Do not change prescribed treatment based on an AI prediction.'
    ]
  },
  {
    id: 4,
    category: 'Lifestyle',
    icon: 'fa-moon',
    title: 'Sleep and Wellbeing',
    description:
      'Maintain healthy sleep habits and support emotional wellbeing.',
    details: [
      'Follow a consistent sleep schedule.',
      'Create a comfortable sleeping environment.',
      'Seek professional help for persistent sleep difficulties.',
      'Discuss ongoing stress or anxiety with a qualified professional.'
    ]
  },
  {
    id: 5,
    category: 'Prevention',
    icon: 'fa-smoking-ban',
    title: 'Tobacco Awareness',
    description:
      'Understand the cardiovascular risks associated with tobacco.',
    details: [
      'Avoid tobacco use and secondhand smoke.',
      'Seek professional support for smoking cessation.',
      'Discuss available cessation options with your healthcare provider.'
    ]
  },
  {
    id: 6,
    category: 'Awareness',
    icon: 'fa-heartbeat',
    title: 'Understanding Heart Health',
    description:
      'Learn about important cardiovascular health indicators.',
    details: [
      'Blood pressure measures the force of blood against artery walls.',
      'Cholesterol is one of several cardiovascular risk factors.',
      'Heart rate varies with activity, medication and health conditions.',
      'Clinical measurements should be interpreted in their medical context.'
    ]
  },
  {
    id: 7,
    category: 'Awareness',
    icon: 'fa-weight',
    title: 'Understanding BMI',
    description:
      'Learn how body mass index is used as a screening measure.',
    details: [
      'BMI is calculated from height and weight.',
      'BMI does not directly measure body fat or cardiovascular health.',
      'Adult BMI categories are not intended for children or pregnancy.',
      'Discuss your individual health assessment with a clinician.'
    ]
  },
  {
    id: 8,
    category: 'Awareness',
    icon: 'fa-exclamation-triangle',
    title: 'Emergency Warning Signs',
    description:
      'Recognize symptoms that may require urgent medical attention.',
    details: [
      'Sudden or severe chest pain requires urgent attention.',
      'Difficulty breathing can be a medical emergency.',
      'Do not wait for an AI prediction when experiencing emergency symptoms.',
      'Contact local emergency services when urgent medical care is needed.'
    ]
  }
];

import TrendChart from './components/TrendChart';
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

  const heading = (
    title: string,
    subtitle: string
  ) => (
    <header className="page-heading">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  );

  const disclaimer = (
    <div className="disclaimer">
      <i
        className="fas fa-shield-alt"
        aria-hidden="true"
      />

      <p>
        CardioCare AI is an educational risk screening
        tool, not a diagnosis or substitute for
        professional medical care. Seek emergency
        care for severe or sudden chest pain,
        difficulty breathing or other urgent symptoms.
      </p>
    </div>
  );

  const summary = (
    label: string,
    value: string | number,
    detail: string,
    icon: string
  ) => (
    <div className="health-summary-card">
      <div className="summary-icon">
        <i
          className={`fas ${icon}`}
          aria-hidden="true"
        />
      </div>

      <p>{label}</p>
      <h2>{value}</h2>
      <span>{detail}</span>
    </div>
  );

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

  const healthTips = [
    {
      title: 'Balanced Nutrition',
      icon: 'fa-apple-alt',
      description:
        'Choose a varied and nutritious diet.'
    },
    {
      title: 'Stay Active',
      icon: 'fa-walking',
      description:
        'Follow a suitable activity routine.'
    },
    {
      title: 'Quality Sleep',
      icon: 'fa-moon',
      description:
        'Maintain a consistent sleep schedule.'
    },
    {
      title: 'Regular Checkups',
      icon: 'fa-stethoscope',
      description:
        'Discuss heart health with your doctor.'
    }
  ];

  // =============================================
  // APPLICATION RENDERING
  // =============================================

  return (
    <div className="app-layout">

      

      {/* MOBILE HEADER */}

      <div className="cc-mobile-header">
        <div>
          <i className="fas fa-heartbeat" />
          {' '}CardioCare AI
        </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={mobileMenu}
          onClick={() =>
            setMobileMenu(prev => !prev)
          }
        >
          <i
            className={`fas ${
              mobileMenu
                ? 'fa-times'
                : 'fa-bars'
            }`}
          />
        </button>
      </div>

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          mobileMenu ? 'cc-menu-open' : ''
        }`}
      >
        <div className="sidebar-brand">
          <i className="fas fa-heartbeat" />

          <div>
            <h2>CardioCare AI</h2>
            <span>Heart Health Platform</span>
          </div>
        </div>

        <div className="cc-nav-label">
          WORKSPACE
        </div>

        <nav
          className="sidebar-nav"
          aria-label="Main navigation"
        >
          {navigationItems.map(item => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`sidebar-link ${
                activePage === item.id
                  ? 'active'
                  : ''
              }`}
              aria-current={
                activePage === item.id
                  ? 'page'
                  : undefined
              }
              onClick={() => setMobileMenu(false)}
            >
              <i className={`fas ${item.icon}`} />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

      
<div className="sidebar-bottom">

  <div className="cc-account-actions">

    <div className="cc-account-label">
      ACCOUNT
    </div>

    <button
      className="sidebar-link"
      onClick={toggleTheme}
      type="button"
    >
      <i
        className={`fas fa-${
          theme === 'light'
            ? 'moon'
            : 'sun'
        }`}
      />

      <span>
        {theme === 'light'
          ? 'Dark Mode'
          : 'Light Mode'}
      </span>
    </button>

    <LogoutButton
      onLogout={onLogout}
    />

  </div>

  <div className="sidebar-footer">
    <i className="fas fa-shield-alt" />

    <span>
      Your health information matters
    </span>
  </div>

</div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <div className="container cc-main">

          {/* =================================
              1. HEALTH DASHBOARD
              ================================= */}

          {activePage === 'dashboard' && (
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
          )}

          {/* =================================
              2. ADVANCED BMI CALCULATOR
              ================================= */}

          {activePage === 'bmi' && (
            <div className="page-content fade-in">

              {heading(
                'BMI Calculator',
                'Calculate and understand your body mass index.'
              )}

              <div className="cc-two">

                <section className="health-panel">

                  <div className="health-panel-header">
                    <div className="panel-icon">
                      <i className="fas fa-ruler" />
                    </div>

                    <div>
                      <h2>Your Measurements</h2>
                      <p>
                        Enter height and weight below.
                      </p>
                    </div>
                  </div>

                  <div className="cc-measurement-icon">
                    <i className="fas fa-user" />
                  </div>

                  <div className="cc-fields">
                    <div className="form-group">
                      <label htmlFor="bmi-height">
                        Height (cm)
                      </label>

                      <input
                        id="bmi-height"
                        type="number"
                        min="1"
                        step="any"
                        value={height}
                        placeholder="Enter height in cm"
                        onChange={e =>
                          setHeight(e.target.value)
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="bmi-weight">
                        Weight (kg)
                      </label>

                      <input
                        id="bmi-weight"
                        type="number"
                        min="1"
                        step="any"
                        value={weight}
                        placeholder="Enter weight in kg"
                        onChange={e =>
                          setWeight(e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="cc-info-box">
                    <i className="fas fa-info-circle" />

                    Your BMI updates automatically
                    when both measurements are valid.
                  </div>

                  <button
                    type="button"
                    className="cc-button cc-outline-button"
                    onClick={resetBMI}
                  >
                    <i className="fas fa-redo" />
                    Reset Measurements
                  </button>

                </section>

                <section className="health-panel cc-bmi">

                  <h2>Your BMI Result</h2>

                  {/* Dynamic BMI visualization */}

                  <div className="cc-bmi-gauge">

                    <svg viewBox="0 0 300 180">

                      {bmiColors.map((color, i) => {
                        const start =
                          Math.PI - (i * Math.PI) / 4;

                        const end =
                          Math.PI -
                          ((i + 1) * Math.PI) / 4;

                        const r = 115;

                        const x1 =
                          150 + r * Math.cos(start);

                        const y1 =
                          150 - r * Math.sin(start);

                        const x2 =
                          150 + r * Math.cos(end);

                        const y2 =
                          150 - r * Math.sin(end);

                        return (
                          <path
                            key={color}
                            d={`M ${x1} ${y1}
                              A ${r} ${r} 0 0 1
                              ${x2} ${y2}`}
                            fill="none"
                            stroke={color}
                            strokeWidth="18"
                            opacity={
                              bmiCategory === -1 ||
                              bmiCategory === i
                                ? 1
                                : 0.3
                            }
                          />
                        );
                      })}

                      {bmiCategory >= 0 && (
                        <g>
                          <line
                            x1="150"
                            y1="150"
                            x2={
                              150 +
                              91 *
                                Math.cos(
                                  Math.PI -
                                    ((bmiCategory + 0.5) *
                                      Math.PI) /
                                      4
                                )
                            }
                            y2={
                              150 -
                              91 *
                                Math.sin(
                                  Math.PI -
                                    ((bmiCategory + 0.5) *
                                      Math.PI) /
                                      4
                                )
                            }
                            stroke="var(--text-color)"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />

                          <circle
                            cx="150"
                            cy="150"
                            r="8"
                            fill="var(--text-color)"
                          />
                        </g>
                      )}

                      <text
                        x="150"
                        y="85"
                        textAnchor="middle"
                        fontSize="12"
                        fill="var(--light-text)"
                      >
                        BMI Category
                      </text>

                      <text
                        x="150"
                        y="118"
                        textAnchor="middle"
                        fontSize="27"
                        fontWeight="700"
                        fill={bmiColor}
                      >
                        {validBMI && bmiNumber !== null
                          ? bmiNumber.toFixed(1)
                          : '—'}
                      </text>

                    </svg>
                  </div>

                  <div
                    className="cc-category-label"
                    style={{
                      color: bmiColor,
                      borderColor: bmiColor
                    }}
                  >
                    {bmiResult
                      ? bmiResult.category
                      : 'Awaiting measurements'}
                  </div>

                  <div className="cc-scale">
                    {[
                      ['Underweight', '< 18.5'],
                      ['Healthy range', '18.5–24.9'],
                      ['Overweight', '25–29.9'],
                      ['Obesity', '30+']
                    ].map(([label, range], i) => (
                      <span
                        key={label}
                        style={{
                          borderColor: bmiColors[i],
                          fontWeight:
                            bmiCategory === i
                              ? 700
                              : 400
                        }}
                      >
                        {label}
                        <br />
                        {range}
                      </span>
                    ))}
                  </div>

                  <p className="cc-muted">
                    The gauge highlights a BMI category,
                    rather than showing a continuous
                    measurement scale.
                  </p>

                </section>

              </div>

              <section className="health-panel cc-spaced-panel">
                <div className="dashboard-panel-heading">
                  <h3>Adult BMI Reference Ranges</h3>
                </div>

                <div className="cc-bmi-reference">
                  {[
                    ['Underweight', 'Below 18.5'],
                    ['Healthy weight range', '18.5–24.9'],
                    ['Overweight', '25.0–29.9'],
                    ['Obesity', '30.0 and above']
                  ].map(([label, range], i) => (
                    <div
                      key={label}
                      className={`cc-range-row ${
                        bmiCategory === i
                          ? 'cc-range-selected'
                          : ''
                      }`}
                    >
                      <span
                        className="cc-color-dot"
                        style={{
                          background: bmiColors[i]
                        }}
                      />

                      <strong>{label}</strong>

                      <span>{range}</span>

                      {bmiCategory === i && (
                        <i className="fas fa-check-circle" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="cc-formula-box">
                  <strong>BMI Formula</strong>

                  <p>
                    BMI = Weight (kg) ÷ Height (m)²
                  </p>
                </div>

                <p className="cc-muted">
                  BMI is a screening measure, not a
                  diagnosis. These common adult categories
                  are not intended for children or pregnancy.
                  BMI alone cannot determine cardiovascular
                  health.
                </p>
              </section>

              {disclaimer}
            </div>
          )}

          {/* =================================
              3. HEART PREDICTION
              ================================= */}

          {activePage === 'prediction' && (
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
          )}

          {/* =================================
              4. HEALTH REPORTS
              ================================= */}

          {activePage === 'reports' && (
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
          )}

          {/* =================================
              5. PREDICTION HISTORY
              ================================= */}

          {activePage === 'history' && (
            <div className="page-content fade-in">

              {heading(
                'Prediction History',
                'Explore your completed heart risk assessments.'
              )}

              <section className="health-panel">

                <div className="dashboard-panel-heading">
                  <h3>Assessment Records</h3>

                  <span className="cc-muted">
                    {history.length} assessment(s)
                  </span>
                </div>

                <div className="cc-filter-bar">

                  <div className="cc-search-box">
                    <i className="fas fa-search" />

                    <input
                      aria-label="Search assessments"
                      type="search"
                      placeholder="Search date or clinical values..."
                      value={historySearch}
                      onChange={e =>
                        setHistorySearch(e.target.value)
                      }
                    />
                  </div>

                  <select
                    aria-label="Sort assessments"
                    value={sortOrder}
                    onChange={e =>
                      setSortOrder(e.target.value)
                    }
                  >
                    <option value="newest">
                      Newest first
                    </option>

                    <option value="oldest">
                      Oldest first
                    </option>
                  </select>

                </div>

                {history.length > 0 &&
                 filteredHistory.length === 0 ? (
                  <div className="empty-state">
                    <h4>No matching assessments</h4>

                    <p>
                      Try a different search term.
                    </p>

                    <button
                      type="button"
                      className="cc-button"
                      onClick={() =>
                        setHistorySearch('')
                      }
                    >
                      Clear Search
                    </button>
                  </div>
                ) : (
                  records(filteredHistory)
                )}

              </section>

              <div className="cc-info-box">
                <i className="fas fa-shield-alt" />

                Assessment records are saved in the database
                for your account.
                Reloading the application preserves them.
                Download any reports you wish to retain.
              </div>

            </div>
          )}

          {/* =================================
              6. HEALTH INSIGHTS
              ================================= */}

          {activePage === 'insights' && (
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
          )}

          {/* =================================
              7. HEALTH GUIDELINES
              ================================= */}

          {activePage === 'guidelines' && (
            <div className="page-content fade-in">

              {heading(
                'Health Guidelines',
                'Explore educational information for cardiovascular wellbeing.'
              )}

              <section className="cc-guideline-banner">
                <div>
                  <h2>Knowledge supports better care</h2>

                  <p>
                    Learn about cardiovascular health,
                    lifestyle factors and preventive care.
                  </p>
                </div>

                <i
                  className="fas fa-book-medical"
                  aria-hidden="true"
                />
              </section>

              <div className="cc-category-filters">
                {[
                  'All',
                  'Nutrition',
                  'Lifestyle',
                  'Prevention',
                  'Awareness'
                ].map(category => (
                  <button
                    type="button"
                    key={category}
                    className={
                      guidelineCategory === category
                        ? 'cc-filter-active'
                        : ''
                    }
                    aria-pressed={
                      guidelineCategory === category
                    }
                    onClick={() =>
                      setGuidelineCategory(category)
                    }
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="cc-guideline-grid">

                {guidelines
                  .filter(
                    item =>
                      guidelineCategory === 'All' ||
                      item.category === guidelineCategory
                  )
                  .map(item => {

                    const isExpanded =
                      expandedGuidelines.includes(
                        item.id
                      );

                    return (
                      <section
                        className="health-panel cc-guideline-card"
                        key={item.id}
                      >
                        <div className="cc-guideline-top">

                          <div className="summary-icon">
                            <i
                              className={`fas ${item.icon}`}
                            />
                          </div>

                          <span className="cc-tag">
                            {item.category}
                          </span>

                        </div>

                        <h3>{item.title}</h3>

                        <p>{item.description}</p>

                        {isExpanded && (
                          <ul className="cc-guideline-details">
                            {item.details.map(detail => (
                              <li key={detail}>
                                {detail}
                              </li>
                            ))}
                          </ul>
                        )}

                        <button
                          className="cc-text-button"
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedGuidelines(prev =>
                              isExpanded
                                ? prev.filter(
                                    id => id !== item.id
                                  )
                                : [...prev, item.id]
                            )
                          }
                        >
                          {isExpanded
                            ? 'Read Less'
                            : 'Read More'}

                          <i
                            className={`fas ${
                              isExpanded
                                ? 'fa-chevron-up'
                                : 'fa-chevron-down'
                            }`}
                          />
                        </button>

                      </section>
                    );
                  })}

              </div>

              {disclaimer}

            </div>
          )}

          {/* =================================
              8. SETTINGS
              ================================= */}

          {activePage === 'settings' && (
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

                  <strong>{history.length}</strong>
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