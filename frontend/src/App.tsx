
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
import Auth from './components/Auth';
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

// =============================================
// REUSABLE TREND CHART
// =============================================

function TrendChart({
  values,
  labels,
  title,
  unit,
  color
}: {
  values: number[];
  labels: string[];
  title: string;
  unit: string;
  color: string;
}) {
 const [hovered, setHovered] =
  useState<number | null>(null);

  const width = 500;
  const height = 220;

  const left = 45;
  const right = 20;
  const top = 20;
  const bottom = 35;

  const minimum = Math.min(...values);
  const maximum = Math.max(...values);

  const padding = Math.max(
    (maximum - minimum) * 0.2,
    1
  );

  const lower = Math.max(0, minimum - padding);
  const upper = maximum + padding;

  const range = upper - lower || 1;

  const points = values.map((value, i) => ({
    x:
      values.length === 1
        ? width / 2
        : left +
          (i / (values.length - 1)) *
            (width - left - right),

    y:
      top +
      ((upper - value) / range) *
        (height - top - bottom)
  }));

  const path = points
    .map(
      (point, i) =>
        `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    )
    .join(' ');

  return (
    <section className="health-panel cc-chart-card">
      <div className="dashboard-panel-heading">
        <div>
          <h3>{title}</h3>
          <p className="cc-muted">
            Recorded clinical inputs
          </p>
        </div>

        <strong style={{ color }}>
          {values[values.length - 1]} {unit}
        </strong>
      </div>

      {values.length < 2 && (
        <p className="cc-muted">
          Complete another assessment to establish a trend.
        </p>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="cc-trend-svg"
        role="img"
        aria-label={`${title} trend chart`}
      >
        {Array.from({ length: 5 }).map((_, i) => {
          const y =
            top + (i / 4) * (height - top - bottom);

          const tick =
            upper - (i / 4) * range;

          return (
            <g key={i}>
              <line
                x1={left}
                y1={y}
                x2={width - right}
                y2={y}
                stroke="var(--border-color)"
                strokeDasharray="4 4"
              />

              <text
                x={left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--light-text)"
              >
                {tick.toFixed(0)}
              </text>
            </g>
          );
        })}

        <path
          d={path}
          stroke={color}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, i) => (
          <g key={i}>
            <circle
              cx={point.x}
              cy={point.y}
              r={hovered === i ? 7 : 4}
              fill={color}
              stroke="var(--card-background)"
              strokeWidth="2"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <title>
                {labels[i]}: {values[i]} {unit}
              </title>
            </circle>

            {(i === 0 ||
              i === points.length - 1 ||
              (points.length <= 6)) && (
              <text
                x={point.x}
                y={height - 10}
                textAnchor="middle"
                fontSize="10"
                fill="var(--light-text)"
              >
                {i + 1}
              </text>
            )}
          </g>
        ))}
      </svg>

      {hovered !== null && (
        <div className="cc-chart-tooltip">
          Assessment {hovered + 1}: {values[hovered]}{' '}
          {unit} · {labels[hovered]}
        </div>
      )}

      <p className="cc-muted">
        Assessments shown in chronological order.
      </p>
    </section>
  );
}

// =============================================
// MAIN APPLICATION
// =============================================

function App() {
  const [account, setAccount] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api('me')
      .then(() => setAccount(true))
      .catch(() => {
        sessionStorage.removeItem('cardiocare-token');
      })
      .finally(() => setChecking(false));
  }, []);

  function handleLogout() {
    sessionStorage.removeItem('cardiocare-token');

    window.location.hash = 'dashboard';

    document.documentElement.setAttribute(
      'data-theme',
      'light'
    );

    setAccount(false);
    window.scrollTo(0, 0);
  }

  if (checking) {
    return (
      <p role="status">
        Checking account...
      </p>
    );
  }

  if (!account) {
    return (
      <Auth onLogin={() => setAccount(true)} />
    );
  }

  return (
    <DashboardApp onLogout={handleLogout} />
  );
}

function DashboardApp({onLogout}:{onLogout:()=>void}) {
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

      <style>{frontendStyles}</style>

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

const frontendStyles = `

:root {
  --icon-background: #DCEFEA;
  --icon-color: #287D91;
  --cc-soft-danger: #FCE8E8;
}

[data-theme='dark'] {
  --icon-background: #244E59;
  --icon-color: #75B8CB;
  --cc-soft-danger: #472D38;
}

.app-layout {
  align-items: flex-start;
}

.main-content {
  min-height: 100vh;
  flex: 1;
  min-width: 0;
}

.cc-main {
  flex: 1;
  padding: 1.5rem;
  min-width: 0;
}

.cc-mobile-header {
  display: none;
}

/* Sidebar */

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100dvh;
  min-height: 0;
  width: 250px;
  flex: 0 0 250px;
  padding: 1.2rem 1rem;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #527087 transparent;
}

.sidebar-brand {
  margin-bottom: 1.25rem;
}

.sidebar-nav {
  gap: 0.2rem;
}

.sidebar-link {
  padding: 0.65rem 0.8rem;
  font-size: 0.86rem;
  font-weight: 500;
}

.cc-nav-label {
  font-size: 0.65rem;
  letter-spacing: 1.2px;
  color: #A8BBC8;
  padding: 0 0.8rem;
  margin-bottom: 0.6rem;
}

/* Page headings */

.page-heading {
  margin-bottom: 1.4rem;
}

.page-heading h1,
.cc-dashboard-heading h1 {
  font-size: 1.85rem;
  margin-bottom: 0.25rem;
}

.page-heading p,
.cc-dashboard-heading p {
  color: var(--light-text);
  font-size: 0.9rem;
}

.cc-dashboard-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.2rem;
}

.cc-date-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: var(--light-text);
  background: var(--card-background);
  border: 1px solid var(--border-color);
  padding: 0.65rem 0.9rem;
  border-radius: 8px;
}

/* Dashboard */

.welcome-banner {
  padding: 1.5rem 1.75rem;
  border-radius: 12px;
  margin-bottom: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.banner-content {
  flex: 1;
  min-width: 0;
}

.welcome-banner h2 {
  font-size: 1.55rem;
  margin: 0.4rem 0;
}

.welcome-banner p {
  font-size: 0.85rem;
  margin-bottom: 1rem;
}

.banner-btn {
  padding: 0.65rem 1rem;
}

.ecg-illustration {
  width: 30%;
  max-width: 300px;
  flex-shrink: 0;
  opacity: 0.9;
}

.ecg-illustration svg {
  width: 100%;
  height: auto;
  display: block;
}

.ecg-line {
  filter: drop-shadow(0 0 5px #55D6D0);
}

/* Summary cards */

.health-summary-grid {
  grid-template-columns:
    repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.2rem;
}

.health-summary-card {
  padding: 1rem;
  min-height: 145px;
  min-width: 0;
  border-radius: 12px;
}

.health-summary-card h2 {
  font-size: 1.5rem;
  overflow-wrap: anywhere;
}

.health-summary-card p {
  font-size: 0.8rem;
  margin-bottom: 0.3rem;
}

.health-summary-card span {
  font-size: 0.75rem;
}

.summary-icon {
  width: 38px;
  height: 38px;
  font-size: 1rem;
  margin-bottom: 0.6rem;
}

/* Quick actions */

.dashboard-section-heading {
  font-size: 1.15rem;
  margin: 1.2rem 0 0.8rem;
}

.quick-actions-grid {
  gap: 1rem;
}

.cc-action {
  padding: 1rem;
  min-height: 155px;
  border-radius: 12px;
}

.cc-action h3 {
  font-size: 0.95rem;
}

.cc-action p {
  font-size: 0.8rem;
  margin-bottom: 0.6rem;
}

.cc-action span {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
}

/* Common panel components */

.health-panel {
  min-width: 0;
  padding: 1.25rem;
  border-radius: 12px;
  background: var(--card-background);
  border: 1px solid var(--border-color);
}

.health-panel-header {
  padding-bottom: 1rem;
  margin-bottom: 1.2rem;
  border-bottom: 1px solid var(--border-color);
}

.dashboard-panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding-bottom: 0.8rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.dashboard-panel-heading h3 {
  font-size: 1rem;
  margin: 0;
}

.dashboard-panel-heading .cc-muted {
  margin: 0;
}

.cc-spaced-panel {
  margin-top: 1.25rem;
}

.view-all-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.8rem;
  color: var(--primary-color);
}

.view-all-link:hover {
  text-decoration: underline;
}

.dashboard-bottom-grid {
  display: grid;
  grid-template-columns:
    minmax(0, 1.6fr)
    minmax(0, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.empty-state {
  padding: 2rem 1rem;
  text-align: center;
}

.empty-state-icon {
  width: 65px;
  height: 65px;
  background: var(--icon-background);
  color: var(--icon-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  margin: 0 auto 1rem;
}

.empty-state h4 {
  font-size: 1rem;
  color: var(--text-color);
}

.empty-state p {
  font-size: 0.85rem;
  margin-bottom: 1rem;
  color: var(--light-text);
}

.empty-state .cc-button {
  color: white;
  text-decoration: none;
}

.health-tip-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 0.9rem;
}

.health-tip-item > i {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--icon-background);
  color: var(--icon-color);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.health-tip-item h4 {
  font-size: 0.85rem;
  margin-bottom: 3px;
}

.health-tip-item p {
  display: block;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--light-text);
  margin: 0;
}

.cc-two {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
  align-items: stretch;
}

.cc-muted {
  color: var(--light-text);
  font-size: 0.8rem;
}

.cc-info-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: var(--background-color);
  border: 1px solid var(--border-color);
  padding: 0.9rem;
  border-radius: 8px;
  font-size: 0.8rem;
  color: var(--text-color);
  margin: 1rem 0;
}

.cc-info-box i {
  color: var(--icon-color);
  margin-top: 3px;
  flex-shrink: 0;
}

/* Buttons */

.cc-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  background: #287D91;
  color: white;
  border: 1px solid transparent;
  padding: 0.65rem 1rem;
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
}

.cc-button:hover:not(:disabled) {
  background: #226D7E;
}

.cc-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.cc-outline-button {
  background: transparent;
  border-color: var(--border-color);
  color: var(--primary-color);
}

.cc-outline-button:hover:not(:disabled) {
  background: var(--background-color);
  color: var(--primary-color);
}

.cc-danger-button {
  background: #D9534F;
  color: white;
}

.cc-danger-button:hover:not(:disabled) {
  background: #B83F3C;
}

/* BMI calculator */

.cc-measurement-icon {
  background: var(--background-color);
  color: var(--icon-color);
  width: 85px;
  height: 85px;
  border-radius: 50%;
  margin: 0 auto 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.7rem;
}

.cc-fields {
  display: grid;
  gap: 1rem;
  margin-bottom: 1rem;
}

.cc-bmi {
  text-align: center;
}

.cc-bmi-gauge {
  width: 100%;
  max-width: 350px;
  margin: 1rem auto 0;
}

.cc-bmi-gauge svg {
  display: block;
  width: 100%;
  height: auto;
}

.cc-category-label {
  display: inline-block;
  border: 1px solid;
  border-radius: 20px;
  padding: 0.35rem 1rem;
  font-size: 0.85rem;
  font-weight: 600;
}

.cc-scale {
  display: grid;
  grid-template-columns:
    repeat(4, minmax(0, 1fr));
  gap: 5px;
  margin: 1.5rem 0;
}

.cc-scale span {
  font-size: 0.7rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
  border-top: 7px solid;
  padding-top: 0.5rem;
}

.cc-bmi-reference {
  display: grid;
  gap: 8px;
}

.cc-range-row {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--background-color);
  padding: 0.85rem;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 0.82rem;
}

.cc-range-row strong {
  flex: 1;
  font-weight: 500;
}

.cc-range-selected {
  border-color: var(--icon-color);
}

.cc-range-row i {
  color: var(--icon-color);
}

.cc-color-dot {
  height: 11px;
  width: 11px;
  border-radius: 50%;
  flex-shrink: 0;
}

.cc-formula-box {
  margin-top: 1.2rem;
  padding: 1rem;
  border: 1px dashed var(--border-color);
  border-radius: 8px;
}

.cc-formula-box p {
  margin: 0.5rem 0 0;
}

/* Prediction */

.cc-step-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.2rem;
}

.cc-step {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--card-background);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 0.85rem;
  font-size: 0.82rem;
}

.cc-step > span {
  background: var(--icon-background);
  color: var(--icon-color);
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-weight: 700;
}

.cc-error-box {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  background: var(--cc-soft-danger);
  color: var(--danger-color);
  padding: 0.8rem;
  border-radius: 8px;
  margin: 1rem 0;
  font-size: 0.85rem;
}

.cc-loading {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 1rem;
  font-size: 0.85rem;
  color: var(--light-text);
}

.cc-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid var(--border-color);
  border-top-color: #287D91;
  border-radius: 50%;
  animation: cc-spin 0.8s linear infinite;
}

@keyframes cc-spin {
  to { transform: rotate(360deg); }
}

.cc-result {
  margin-top: 1.5rem;
}

.cc-result-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin: 1rem 0;
}

/* Reports and history */

.cc-table-wrap {
  overflow-x: auto;
  width: 100%;
}

.cc-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}

.cc-table th,
.cc-table td {
  padding: 0.8rem 0.65rem;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

.cc-table th {
  background: var(--background-color);
  color: var(--light-text);
  font-weight: 600;
  white-space: nowrap;
}

.cc-table tbody tr:hover {
  background: var(--background-color);
}

.cc-table td:last-child {
  white-space: nowrap;
}

.cc-table-actions {
  display: flex;
  gap: 5px;
}

.cc-table-actions .cc-button {
  font-size: 0.72rem;
  padding: 0.4rem 0.6rem;
}

.cc-report-select {
  width: auto;
  max-width: 100%;
  font-size: 0.8rem;
}

.cc-filter-bar {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.2rem;
}

.cc-search-box {
  position: relative;
  flex: 1;
}

.cc-search-box > i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--light-text);
  font-size: 0.85rem;
}

.cc-search-box input {
  padding-left: 2.2rem;
  font-size: 0.85rem;
}

.cc-filter-bar select {
  width: auto;
  font-size: 0.85rem;
}

/* Health insights */

.cc-chart-grid {
  margin-top: 1.25rem;
}

.cc-chart-card {
  overflow: hidden;
}

.cc-chart-card .dashboard-panel-heading {
  align-items: flex-start;
}

.cc-trend-svg {
  display: block;
  width: 100%;
  height: auto;
}

.cc-chart-tooltip {
  background: var(--background-color);
  border-radius: 7px;
  padding: 0.5rem 0.7rem;
  color: var(--text-color);
  font-size: 0.75rem;
}

/* Health guidelines */

.cc-guideline-banner {
  background: linear-gradient(
    120deg,
    #153B59,
    #287D91
  );
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.cc-guideline-banner h2 {
  font-size: 1.4rem;
  margin-bottom: 0.5rem;
}

.cc-guideline-banner p {
  font-size: 0.85rem;
  color: #D8EAF1;
}

.cc-guideline-banner > i {
  font-size: 3.5rem;
  color: #A7E1E1;
  flex-shrink: 0;
}

.cc-category-filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 1.2rem;
}

.cc-category-filters button {
  background: var(--card-background);
  color: var(--text-color);
  padding: 0.5rem 0.9rem;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  font-size: 0.8rem;
  font-family: inherit;
  cursor: pointer;
}

.cc-category-filters button.cc-filter-active {
  color: white;
  border-color: #287D91;
  background: #287D91;
}

.cc-guideline-grid {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 1rem;
  align-items: start;
}

.cc-guideline-card {
  display: flex;
  flex-direction: column;
  min-height: 205px;
}

.cc-guideline-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.cc-guideline-card h3 {
  font-size: 1rem;
}

.cc-guideline-card > p {
  color: var(--light-text);
  font-size: 0.85rem;
}

.cc-tag {
  background: var(--background-color);
  color: var(--light-text);
  border-radius: 20px;
  padding: 0.25rem 0.6rem;
  font-size: 0.65rem;
}

.cc-guideline-details {
  padding-left: 1.1rem;
  margin: 1rem 0;
  font-size: 0.83rem;
}

.cc-guideline-details li {
  margin-bottom: 0.6rem;
}

.cc-text-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--primary-color);
  border: 0;
  background: transparent;
  padding: 0.7rem 0 0;
  margin-top: auto;
  cursor: pointer;
  text-align: left;
}

/* Settings */

.cc-settings {
  margin-bottom: 1.2rem;
}

.cc-theme-options {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 210px));
  gap: 1rem;
}

.cc-theme-option {
  background: var(--card-background);
  border: 2px solid var(--border-color);
  color: var(--text-color);
  padding: 0.8rem;
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.85rem;
  font-family: inherit;
}

.cc-theme-selected {
  border-color: #287D91;
}

.cc-theme-preview {
  display: flex;
  position: relative;
  padding: 12px 8px 12px 30%;
  gap: 6px;
  height: 85px;
  border-radius: 6px;
  margin-bottom: 0.8rem;
  flex-direction: column;
  overflow: hidden;
}

.cc-light-preview {
  background: #EAF4F8;
}

.cc-dark-preview {
  background: #102536;
}

.cc-theme-preview > div {
  position: absolute;
  top: 0;
  left: 0;
  width: 24%;
  height: 100%;
  background: #153B59;
}

.cc-theme-preview > span {
  height: 25px;
  background: #FFFFFF;
  border-radius: 4px;
}

.cc-dark-preview > span {
  background: #19364A;
}

.cc-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 1rem 0;
  border-bottom: 1px solid var(--border-color);
}

.cc-setting-row strong {
  font-size: 0.9rem;
}

.cc-setting-row p {
  font-size: 0.8rem;
  color: var(--light-text);
  margin: 0.3rem 0 0;
}

.cc-danger-zone {
  margin-top: 1rem;
  padding: 1rem;
  background: var(--cc-soft-danger);
  border: 1px solid var(--danger-color);
  border-radius: 8px;
}

.cc-danger-zone h3 {
  color: var(--danger-color);
  font-size: 1rem;
}

.cc-danger-zone p {
  font-size: 0.85rem;
}

.cc-about-brand {
  text-align: center;
  padding: 1.5rem;
}

.cc-about-brand > i {
  font-size: 3rem;
  color: var(--icon-color);
}

.cc-about-brand h2 {
  margin: 0.6rem 0 0.25rem;
}

.cc-about-brand span {
  font-size: 0.8rem;
  color: var(--light-text);
}

/* Notifications */

.cc-toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  max-width: calc(100vw - 48px);
  z-index: 1500;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0.9rem 1.2rem;
  border-radius: 10px;
  background: #153B59;
  color: white;
  box-shadow: 0 5px 20px rgba(0,0,0,.2);
  font-size: 0.85rem;
}

.cc-toast button {
  background: transparent;
  border: 0;
  color: white;
  cursor: pointer;
}

.cc-footer {
  margin-top: auto;
  text-align: center;
  font-size: 0.75rem;
  color: var(--light-text);
  padding: 1.2rem;
}

/* Responsive layout */

@media (max-width: 1150px) {

  .health-summary-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .dashboard-bottom-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .cc-guideline-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .quick-actions-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

}

@media (max-width: 900px) {

  .cc-two {
    grid-template-columns: minmax(0, 1fr);
  }

  .ecg-illustration {
    display: none;
  }

  .cc-step-grid {
    gap: 0.5rem;
  }

  .cc-step {
    font-size: 0.75rem;
    padding: 0.6rem;
  }

}

@media (max-width: 768px) {

  .app-layout {
    flex-direction: column;
  }

  .cc-mobile-header {
    position: sticky;
    top: 0;
    z-index: 1100;
    width: 100%;
    background: #153B59;
    color: white;
    padding: 1rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 700;
  }

  .cc-mobile-header i {
    color: #55D6D0;
  }

  .cc-mobile-header button {
    background: transparent;
    border: 0;
    color: white;
    font-size: 1.2rem;
    cursor: pointer;
  }

  .sidebar {
    display: none;
    position: relative;
    width: 100%;
    min-width: 0;
    flex: none;
    height: auto;
    min-height: 0;
    padding: 0.8rem;
  }

  .sidebar.cc-menu-open {
    display: flex;
  }

  .sidebar-brand,
  .cc-nav-label {
    display: none;
  }

  .sidebar-nav {
    display: grid;
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .sidebar-footer {
    display: none;
  }

  .sidebar-bottom {
    padding-top: 0.6rem;
  }

  .main-content {
    width: 100%;
  }

  .cc-main {
    padding: 1rem;
  }

  .welcome-banner {
    padding: 1.2rem;
  }

  .welcome-banner h2 {
    font-size: 1.3rem;
  }

  .page-heading h1,
  .cc-dashboard-heading h1 {
    font-size: 1.6rem;
  }

  .cc-guideline-banner > i {
    font-size: 2.2rem;
  }

}

@media (max-width: 500px) {

  .cc-main {
    padding: 0.8rem;
  }

  .health-panel {
    padding: 1rem;
  }

  .health-summary-grid {
    gap: 0.7rem;
  }

  .health-summary-card {
    padding: 0.8rem;
    min-height: 130px;
  }

  .health-summary-card h2 {
    font-size: 1.25rem;
  }

  .quick-actions-grid,
  .cc-guideline-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .cc-step-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .cc-filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .cc-filter-bar select {
    width: 100%;
  }

  .cc-range-row {
    font-size: 0.72rem;
    gap: 7px;
  }

  .cc-scale span {
    font-size: 0.62rem;
  }

  .cc-date-label {
    font-size: 0.7rem;
  }

  .cc-guideline-banner h2 {
    font-size: 1.15rem;
  }

  .cc-guideline-banner > i {
    display: none;
  }

}

@media (max-width: 340px) {

  .health-summary-grid,
  .sidebar-nav,
  .cc-theme-options {
    grid-template-columns: minmax(0, 1fr);
  }

}

@media (prefers-reduced-motion: reduce) {

  .cc-spinner {
    animation: none;
  }

  .fade-in {
    animation: none;
  }

}

`;

export default App;
