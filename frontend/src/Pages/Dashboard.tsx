function Dashboard() {
  return (
    <div className="page-content fade-in">

      {/* Page Heading */}
      <div className="page-heading">
        <h1>Health Dashboard</h1>
        <p>Welcome to your heart health overview</p>
      </div>

      {/* Welcome Banner */}
      <div className="welcome-banner">

        <div className="banner-content">
          <span className="banner-label">
            YOUR HEART HEALTH COMPANION
          </span>

          <h2>Take charge of your heart health</h2>

          <p>
            Understand your health indicators, assess
            your heart disease risk and track your
            health over time.
          </p>

          <a href="#prediction" className="banner-btn">
            Start Assessment
            <i className="fas fa-arrow-right"></i>
          </a>
        </div>

        <div className="banner-illustration">
          <i className="fas fa-heartbeat"></i>
        </div>

      </div>

      {/* Health Summary */}
      <div className="health-summary-grid">

        <div className="health-summary-card">
          <div className="summary-icon">
            <i className="fas fa-heartbeat"></i>
          </div>
          <p>Latest Risk Result</p>
          <h2>--</h2>
          <span>No assessment yet</span>
        </div>

        <div className="health-summary-card">
          <div className="summary-icon">
            <i className="fas fa-weight"></i>
          </div>
          <p>Body Mass Index</p>
          <h2>--</h2>
          <span>Not calculated</span>
        </div>

        <div className="health-summary-card">
          <div className="summary-icon">
            <i className="fas fa-clipboard-check"></i>
          </div>
          <p>Total Assessments</p>
          <h2>0</h2>
          <span>Completed assessments</span>
        </div>

        <div className="health-summary-card">
          <div className="summary-icon">
            <i className="fas fa-file-medical"></i>
          </div>
          <p>Health Reports</p>
          <h2>0</h2>
          <span>Available reports</span>
        </div>

      </div>

      {/* Quick Actions */}
      <h2 className="dashboard-section-heading">
        Quick Actions
      </h2>

      <div className="quick-actions-grid">

        <div className="quick-action-card">
          <div className="summary-icon">
            <i className="fas fa-heartbeat"></i>
          </div>
          <h3>Heart Risk Assessment</h3>
          <p>Assess your heart disease risk using AI.</p>

          <a href="#prediction">
            Start Assessment
            <i className="fas fa-arrow-right"></i>
          </a>
        </div>

        <div className="quick-action-card">
          <div className="summary-icon">
            <i className="fas fa-calculator"></i>
          </div>
          <h3>BMI Calculator</h3>
          <p>Calculate and understand your body mass index.</p>

          <a href="#bmi">
            Calculate BMI
            <i className="fas fa-arrow-right"></i>
          </a>
        </div>

        <div className="quick-action-card">
          <div className="summary-icon">
            <i className="fas fa-file-medical"></i>
          </div>
          <h3>My Health Reports</h3>
          <p>Access your health assessment reports.</p>

          <a href="#reports">
            View Reports
            <i className="fas fa-arrow-right"></i>
          </a>
        </div>

      </div>

      {/* Bottom Dashboard Section */}
      <div className="dashboard-bottom-grid">

        <div className="health-panel">
          <h3>Recent Assessments</h3>

          <div className="empty-state">
            <i className="fas fa-clipboard-list"></i>
            <h4>No assessments yet</h4>
            <p>
              Complete your first heart risk assessment
              to get started.
            </p>
            <a href="#prediction">
              Start your first assessment
            </a>
          </div>
        </div>

        <div className="health-panel health-tips">
          <h3>Heart Health Tips</h3>

          <p>
            <i className="fas fa-check-circle"></i>
            Stay physically active.
          </p>

          <p>
            <i className="fas fa-check-circle"></i>
            Maintain a balanced diet.
          </p>

          <p>
            <i className="fas fa-check-circle"></i>
            Prioritize quality sleep.
          </p>

          <p>
            <i className="fas fa-check-circle"></i>
            Schedule regular health checkups.
          </p>

          <a href="#guidelines">
            Explore health guidelines
          </a>
        </div>

      </div>

      {/* Medical Disclaimer */}
      <div className="disclaimer">
        <i className="fas fa-shield-alt"></i>
        <p>
          CardioCare AI provides informational risk
          screening and does not replace professional
          medical diagnosis or consultation.
        </p>
      </div>

    </div>
  );
}

export default Dashboard;
