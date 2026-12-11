
import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "../controllers/Account";
import AuthLayout from "../Pages/AuthLayout";
import AuthFormInput from "../Pages/AuthFormInput";
import "../Pages/auth.css";
interface AuthProps {
  onLogin: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
}

export default function Auth({ onLogin }: AuthProps) {
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] =
    useState<FormErrors>({});

  const [busy, setBusy] = useState(false);

  // Validate user input before sending it to Flask
  function validateForm(): boolean {
    const errors: FormErrors = {};

    if (signup && !name.trim()) {
      errors.name = "Please enter your full name.";
    }

    if (!email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Please enter your password.";
    } else if (password.length < 8) {
      errors.password =
        "Your password must contain at least 8 characters.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  }

  // Clear an individual field error when edited
  function clearFieldError(field: keyof FormErrors) {
    setFieldErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setError("");
  }

  // Connect to the existing authentication API
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    setError("");

    if (!validateForm()) return;

    setBusy(true);

    try {
      const response = await api(
        signup ? "signup" : "login",
        "POST",
        {
          name: name.trim(),
          email: email.trim(),
          password,
        }
      );

      if (!response.token) {
        throw new Error(
          "Unable to establish a login session."
        );
      }

      // Preserve existing authentication mechanism
      sessionStorage.setItem(
        "cardiocare-token",
        response.token
      );

      onLogin();

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Unable to connect. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  // Switch between login and signup
  function switchMode() {
    if (busy) return;

    setSignup((previous) => !previous);
    setError("");
    setFieldErrors({});
    setPassword("");
  }

  // Dynamic signup password feedback
  const passwordRequirements = [
    {
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      label: "Contains a letter",
      met: /[a-zA-Z]/.test(password),
    },
    {
      label: "Contains a number",
      met: /[0-9]/.test(password),
    },
    {
      label: "Contains a special character",
      met: /[^a-zA-Z0-9\s]/.test(password),
    },
  ];

  const strength = passwordRequirements.filter(
    (requirement) => requirement.met
  ).length;

  const strengthLabel =
    strength <= 1
      ? "Weak"
      : strength === 2
      ? "Fair"
      : strength === 3
      ? "Good"
      : "Strong";

  return (
    <AuthLayout
      title={
        signup
          ? "Create your account"
          : "Welcome back"
      }
      subtitle={
        signup
          ? "Start your heart health journey with CardioCare AI."
          :"Log in to access your heart health assessments and track your progress."
      }
    >
      {/* Login and signup navigation */}
      <div
        className="cc-auth-tabs"
        role="group"
        aria-label="Authentication options"
      >
        <button
          type="button"
          className={
            "cc-auth-tab" +
            (!signup ? " cc-tab-active" : "")
          }
          aria-pressed={!signup}
          onClick={() => signup && switchMode()}
          disabled={busy}
        >
          Log in
        </button>

        <button
          type="button"
          className={
            "cc-auth-tab" +
            (signup ? " cc-tab-active" : "")
          }
          aria-pressed={signup}
          onClick={() => !signup && switchMode()}
          disabled={busy}
        >
          Create account
        </button>
      </div>

      {/* Authentication form */}
      <form
        className="cc-auth-form"
        onSubmit={submit}
        noValidate
        aria-busy={busy}
      >

        {/* Name field - signup only */}
        {signup && (
          <AuthFormInput
            label="Full name"
            name="name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(value) => {
              setName(value);
              clearFieldError("name");
            }}
            error={fieldErrors.name}
            autoComplete="name"
            disabled={busy}
          />
        )}

        {/* Email field */}
        <AuthFormInput
          label="Email address"
          name="email"
          type="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(value) => {
            setEmail(value);
            clearFieldError("email");
          }}
          error={fieldErrors.email}
          autoComplete="email"
          disabled={busy}
        />

        {/* Password field */}
        <AuthFormInput
          key={signup ? "signup-password" : "login-password"}
          label="Password"
          name="password"
          type="password"
          placeholder={
            signup
              ? "Create a secure password"
              : "Enter your password"
          }
          value={password}
          onChange={(value) => {
            setPassword(value);
            clearFieldError("password");
          }}
          error={fieldErrors.password}
          autoComplete={
            signup ? "new-password" : "current-password"
          }
          hint={
            signup
              ? "Use at least 8 characters."
              : undefined
          }
          disabled={busy}
        />

        {/* Password strength - signup only */}
        {signup && password.length > 0 && (
          <div className="cc-password-strength">

            <div className="cc-strength-heading">
              <span>Password strength</span>

              <strong
                className={`cc-strength-level-${strength}`}
              >
                {strengthLabel}
              </strong>
            </div>

            <div
              className="cc-strength-bars"
              aria-hidden="true"
            >
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={
                    "cc-strength-bar" +
                    (level <= strength
                      ? ` cc-strength-fill-${strength}`
                      : "")
                  }
                />
              ))}
            </div>

            <div className="cc-password-checklist">
              {passwordRequirements.map((requirement) => (
                <div
                  key={requirement.label}
                  className={
                    "cc-password-rule" +
                    (requirement.met
                      ? " cc-rule-met"
                      : "")
                  }
                >
                  <span aria-hidden="true">
                    {requirement.met ? "✓" : "○"}
                  </span>

                  <span>
                    {requirement.label}
                    <span className="cc-sr-only">
                      {requirement.met
                        ? " — met"
                        : " — not met"}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <p className="cc-password-hint">
              Letters, numbers and symbols are recommended
              for a stronger password.
            </p>

          </div>
        )}

        {/* Backend error message */}
        {error && (
          <div
            className="cc-auth-error"
            role="alert"
          >
            <strong>
              {signup
                ? "Unable to create account"
                : "Unable to log in"}
            </strong>

            <div>{error}</div>
          </div>
        )}

        {/* Primary action button */}
        <button
          type="submit"
          className="cc-auth-submit"
          disabled={busy}
        >
          {busy ? (
            <>
              <span
                className="cc-auth-spinner"
                aria-hidden="true"
              />

              {signup
                ? "Creating account..."
                : "Logging in..."}
            </>
          ) : (
            <>
              <span>
                {signup ? "Create account" : "Log in"}
              </span>

              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12H19" />
                <path d="M12 5L19 12L12 19" />
              </svg>
            </>
          )}
        </button>

        {/* Login / signup switching */}
        <p className="cc-auth-switch">
          {signup
            ? "Already have an account? "
            : "New to CardioCare? "}

          <button
            type="button"
            className="cc-auth-link"
            onClick={switchMode}
            disabled={busy}
          >
            {signup ? "Log in" : "Create an account"}
          </button>
        </p>

      </form>
    </AuthLayout>
  );
}
