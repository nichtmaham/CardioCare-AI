import '../styles/LandingPage.css';

type LandingPageProps = {
  onLogin: () => void;
  onSignup: () => void;
};

const highlights = [
  { icon: 'fa-heartbeat', title: 'Heart Risk Screening', description: 'Explore an educational model-estimated heart-risk score using clinical inputs.' },
  { icon: 'fa-calculator', title: 'BMI Calculator', description: 'Calculate your body mass index and review standard adult reference categories.' },
  { icon: 'fa-file-medical', title: 'Private Health Records', description: 'Review your saved assessments and download reports after signing in.' },
];

export default function LandingPage({ onLogin, onSignup }: LandingPageProps) {
  return (
    <div className="cc-landing">
      <header className="cc-landing-header">
        <a className="cc-landing-brand" href="#home" aria-label="CardioCare AI home">
          <span className="cc-landing-brand-icon" aria-hidden="true"><i className="fas fa-heartbeat" /></span>
          <span>CardioCare <strong>AI</strong></span>
        </a>
        <nav className="cc-landing-nav" aria-label="Account navigation">
          <button className="cc-landing-link" type="button" onClick={onLogin}>Log in</button>
          <button className="cc-landing-button cc-landing-button-small" type="button" onClick={onSignup}>Get started <i className="fas fa-arrow-right" aria-hidden="true" /></button>
        </nav>
      </header>

      <main>
        <section className="cc-landing-hero" aria-labelledby="cc-landing-title">
          <div className="cc-landing-copy">
            <span className="cc-landing-eyebrow"><i className="fas fa-shield-alt" aria-hidden="true" /> YOUR HEART HEALTH COMPANION</span>
            <h1 id="cc-landing-title">A clearer view of <em>your heart health.</em></h1>
            <p>Understand your clinical information with educational AI-assisted risk screening, BMI insights and organized health reports—all in one place.</p>
            <div className="cc-landing-cta">
              <button className="cc-landing-button" type="button" onClick={onSignup}>Create free account <i className="fas fa-arrow-right" aria-hidden="true" /></button>
              <button className="cc-landing-button cc-landing-button-outline" type="button" onClick={onLogin}>I already have an account</button>
            </div>
            <p className="cc-landing-caution">For educational screening only. Not a medical diagnosis or a substitute for a healthcare professional.</p>
          </div>

          <div className="cc-landing-visual" aria-hidden="true">
            <div className="cc-landing-halo" />
            <div className="cc-landing-visual-card">
              <div className="cc-landing-visual-top"><span><i className="fas fa-heartbeat" /> CardioCare AI</span><span className="cc-landing-status">HEALTH OVERVIEW</span></div>
              <div className="cc-landing-heart-circle"><i className="fas fa-heart" /></div>
              <svg viewBox="0 0 360 100" preserveAspectRatio="none" className="cc-landing-ecg">
                <path d="M0 55 H65 L79 55 L92 42 L107 70 L127 18 L151 86 L175 55 H225 L240 43 L255 55 H360" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="cc-landing-visual-caption">Better understanding starts with awareness.</div>
            </div>
            <div className="cc-landing-bubble cc-landing-bubble-one"><i className="fas fa-check-circle" /> Personal insights</div>
            <div className="cc-landing-bubble cc-landing-bubble-two"><i className="fas fa-lock" /> Account-based access</div>
          </div>
        </section>

        <section className="cc-landing-features" aria-label="CardioCare features">
          {highlights.map(item => (
            <article className="cc-landing-feature" key={item.title}>
              <div className="cc-landing-feature-icon"><i className={`fas ${item.icon}`} aria-hidden="true" /></div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </article>
          ))}
        </section>
      </main>
      <footer className="cc-landing-footer">© 2026 CardioCare AI <span>Educational heart-health screening platform</span></footer>
    </div>
  );
}
