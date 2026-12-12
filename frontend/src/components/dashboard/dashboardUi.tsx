/** Reusable stateless dashboard display helpers. */
export const heading = (
    title: string,
    subtitle: string
  ) => (
    <header className="page-heading">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  );

export const disclaimer = (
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

export const summary = (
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
