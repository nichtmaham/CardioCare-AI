
import type { ReactNode } from "react";
import "./auth.css";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

function HeartLogo() {
  return (
    <svg
      viewBox="0 0 48 48"
      width="48"
      height="48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M24 41C20 38 5 28 5 16
           C5 5 18 2 24 13
           C30 2 43 5 43 16
           C43 28 28 38 24 41Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M5 23H15L19 14L25 31L30 19L34 23H43"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FeatureIcon({ type }: {
  type: "assessment" | "wellness" | "history";
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === "assessment" && (
        <>
          <path d="M3 3V21H21" />
          <path d="M7 15V11M12 15V7M17 15V4" />
        </>
      )}

      {type === "wellness" && (
        <>
          <path d="M12 21S3 15 3 8
                   C3 3 9 2 12 7
                   C15 2 21 3 21 8
                   C21 15 12 21 12 21Z" />
          <path d="M3 12H8L10 8L13 15L15 12H21" />
        </>
      )}

      {type === "history" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7V12L16 14" />
        </>
      )}
    </svg>
  );
}

export default function AuthLayout({
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <main className="cc-auth-page">

      {/* Left branding section */}
      <section className="cc-auth-hero">

        <div className="cc-auth-decoration cc-circle-one" />
        <div className="cc-auth-decoration cc-circle-two" />
        <div className="cc-auth-decoration cc-circle-three" />

        <div className="cc-hero-content">

          {/* Brand */}
          <div className="cc-brand">
            <HeartLogo />

            <div>
              <div className="cc-brand-name">
                CardioCare AI
              </div>

              <div className="cc-brand-tagline">
                Heart Health & Wellness
              </div>
            </div>
          </div>

          {/* Hero heading */}
          <div className="cc-hero-heading">

            <span className="cc-hero-label">
              AI-POWERED HEALTH ASSESSMENT
            </span>

            <h2>
              Your heart health.
              <br />
              <span>A smarter approach.</span>
            </h2>

            <p>
              Understand your heart health assessment,
              discover personalized wellness guidance,
              and keep track of your progress.
            </p>

          </div>

          {/* Heart illustration */}
          <div className="cc-heart-visual" aria-hidden="true">
            <div className="cc-heart-orbit cc-orbit-one" />
            <div className="cc-heart-orbit cc-orbit-two" />

            <div className="cc-heart-center">
              <HeartLogo />
            </div>

            <svg
              className="cc-ecg-line"
              viewBox="0 0 600 100"
              fill="none"
            >
              <path
                d="M0 50H100L120 40L140 50H200
                   L220 65L245 10L270 90L290 50
                   H340L360 35L380 50H600"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Application features */}
          <div className="cc-hero-features">

            <div className="cc-feature">
              <div className="cc-feature-icon">
                <FeatureIcon type="assessment" />
              </div>

              <div>
                <h3>Intelligent Assessment</h3>
                <p>ML-based heart health assessment scores.</p>
              </div>
            </div>

            <div className="cc-feature">
              <div className="cc-feature-icon">
                <FeatureIcon type="wellness" />
              </div>

              <div>
                <h3>Personalized Wellness</h3>
                <p>Tailored diet and activity guidance.</p>
              </div>
            </div>

            <div className="cc-feature">
              <div className="cc-feature-icon">
                <FeatureIcon type="history" />
              </div>

              <div>
                <h3>Health History</h3>
                <p>Access your previous health assessments.</p>
              </div>
            </div>

          </div>

          <footer className="cc-hero-footer">
            Understand your health. Make informed choices.
          </footer>

        </div>
      </section>

      {/* Right authentication section */}
      <section
        className="cc-auth-panel"
        aria-labelledby="cc-auth-title"
      >
        <div className="cc-auth-card">

          <div className="cc-mobile-brand">
            <HeartLogo />
            <span>CardioCare AI</span>
          </div>

          <header className="cc-auth-header">

            <span className="cc-auth-eyebrow">
              YOUR PERSONAL HEALTH SPACE
            </span>

            <h1 id="cc-auth-title">{title}</h1>

            <p>{subtitle}</p>

          </header>

          {children}

          <div className="cc-auth-disclaimer">
            CardioCare provides educational health insights
            and is not a substitute for professional
            medical advice.
          </div>

        </div>

        <footer className="cc-auth-footer">
          © {new Date().getFullYear()} CardioCare AI
        </footer>

      </section>

    </main>
  );
}
