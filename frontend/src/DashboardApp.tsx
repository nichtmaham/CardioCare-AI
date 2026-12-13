/// <reference types="vite/client" />
import { useEffect, useState } from 'react';
import { api } from './controllers/Account';
import { initialFormData } from './dashboard/config';
import type { Page } from './dashboard/config';
import type { Assessment } from './dashboard/assessment';
import { useDashboardNavigation } from './hooks/useDashboardNavigation';
import { useBMI } from './hooks/useBMI';
import { useAssessments } from './hooks/useAssessments';
import { useAssessmentHistory } from './hooks/useAssessmentHistory';
import DashboardSidebar from './components/dashboard/DashboardSidebar';
import GuidelinesPage from './components/dashboard/pages/GuidelinesPage';
import SettingsPage from './components/dashboard/pages/SettingsPage';
import BMIPage from './components/dashboard/pages/BMIPage';
import HeartPredictionPage from './components/dashboard/pages/HeartPredictionPage';
import HealthReportsPage from './components/dashboard/pages/HealthReportsPage';
import PredictionHistoryPage from './components/dashboard/pages/PredictionHistoryPage';
import DashboardOverviewPage from './components/dashboard/pages/DashboardOverviewPage';
import HealthInsightsPage from './components/dashboard/pages/HealthInsightsPage';
import AssessmentTable from './components/dashboard/AssessmentTable';
import EmptyAssessmentState from './components/dashboard/EmptyAssessmentState';
import QuickActionCard from './components/dashboard/QuickActionCard';
import MobileDashboardHeader from './components/dashboard/MobileDashboardHeader';
import './styles/dashboard.css';

export default function DashboardApp({onLogout}:{onLogout:()=>void}) {
  const [notice, setNotice] = useState('');
  const { theme, setTheme, activePage, mobileMenu, setMobileMenu, toggleTheme } =
    useDashboardNavigation();
  const {
    height, setHeight, weight, setWeight, bmiResult, setBmiResult,
    bmiNumber, validBMI, bmiCategory, bmiColors, bmiColor, resetBMI
  } = useBMI();
  const {
    loading, error, setError, formData, setFormData,
    history, setHistory, setSelectedId, latest, selected,
    handleChange, handleSubmit, downloadReport
  } = useAssessments(setNotice);
  const {
    historySearch, setHistorySearch, sortOrder, setSortOrder,
    filteredHistory, chronologicalHistory, chartLabels
  } = useAssessmentHistory(history);

  const [guidelineCategory, setGuidelineCategory] = useState('All');
  const [expandedGuidelines, setExpandedGuidelines] = useState<number[]>([]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 4000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const clearSessionData = async () => {
    if (loading) return;
    if (!window.confirm('Clear all assessment history and reset clinical inputs?')) return;
    try {
      await api('history', 'DELETE');
    } catch {
      setNotice('Unable to delete history.');
      return;
    }
    setHistory([]);
    setSelectedId(null);
    setHeight('');
    setWeight('');
    setBmiResult(null);
    setError('');
    setHistorySearch('');
    setFormData({ ...initialFormData });
    setNotice('Assessment history deleted.');
  };

  // Shared presentation components; existing page callback contracts stay intact.
  const action = (title: string, detail: string, page: Page, icon: string) => (
    <QuickActionCard
      title={title}
      detail={detail}
      page={page}
      icon={icon}
      onNavigate={() => setMobileMenu(false)}
    />
  );

  const empty = (message: string, icon = 'fa-clipboard-list') => (
    <EmptyAssessmentState message={message} icon={icon} />
  );

  const records = (data: Assessment[], reports = false) => (
    <AssessmentTable
      data={data}
      reports={reports}
      onView={(id) => {
        setSelectedId(id);
        window.location.hash = 'reports';
      }}
      onDownload={downloadReport}
    />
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