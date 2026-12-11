
import { useId, useState } from "react";
import "./auth.css";

interface AuthFormInputProps {
  label: string;
  name?: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
}

function InputIcon({
  type,
}: {
  type: "text" | "email" | "password";
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === "email" && (
        <>
          <rect
            x="3"
            y="5"
            width="18"
            height="14"
            rx="2"
          />
          <path d="M3 7L12 13L21 7" />
        </>
      )}

      {type === "password" && (
        <>
          <rect
            x="5"
            y="10"
            width="14"
            height="11"
            rx="2"
          />
          <path d="M8 10V7A4 4 0 0 1 16 7V10" />
          <path d="M12 14V17" />
        </>
      )}

      {type === "text" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21V19A8 8 0 0 1 20 19V21" />
        </>
      )}
    </svg>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12S5.5 5 12 5S22 12 22 12
               S18.5 19 12 19S2 12 2 12Z" />

      <circle cx="12" cy="12" r="3" />

      {visible && <path d="M3 3L21 21" />}
    </svg>
  );
}

export default function AuthFormInput({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  hint,
  required = true,
  disabled = false,
  autoComplete,
}: AuthFormInputProps) {
  const id = useId();

  const [showPassword, setShowPassword] =
    useState(false);

  const isPassword = type === "password";

  const inputType =
    isPassword && showPassword ? "text" : type;

  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const describedBy = [
    hint ? hintId : "",
    error ? errorId : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="cc-form-group">

      {/* Accessible field label */}
      <label
        htmlFor={id}
        className="cc-form-label"
      >
        {label}

        {required && (
          <span
            aria-hidden="true"
            style={{
              color: "#b91c1c",
              marginLeft: "4px",
            }}
          >
            *
          </span>
        )}
      </label>

      {/* Input container */}
      <div
        className={
          "cc-input-wrapper cc-has-icon" +
          (isPassword ? " cc-has-toggle" : "")
        }
      >

        {/* Field icon */}
        <span className="cc-input-icon">
          <InputIcon type={type} />
        </span>

        {/* Input field */}
        <input
          id={id}
          name={name}
          className="cc-form-input"
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={
            describedBy || undefined
          }
          spellCheck={false}
          autoCapitalize={
            type === "text" ? "words" : "none"
          }
        />

        {/* Password visibility control */}
        {isPassword && (
          <button
            type="button"
            className="cc-password-toggle"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            disabled={disabled}
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            title={
              showPassword
                ? "Hide password"
                : "Show password"
            }
          >
            <EyeIcon visible={showPassword} />
          </button>
        )}

      </div>

      {/* Input guidance */}
      {hint && (
        <p
          id={hintId}
          className="cc-password-hint"
        >
          {hint}
        </p>
      )}

      {/* Validation error */}
      {error && (
        <p
          id={errorId}
          className="cc-field-error"
          role="alert"
        >
          {error}
        </p>
      )}

    </div>
  );
}
