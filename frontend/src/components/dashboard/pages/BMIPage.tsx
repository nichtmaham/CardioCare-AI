/** BMI calculator presentation. BMI calculation remains in DashboardApp. */
import type { Dispatch, SetStateAction } from 'react';
import type { BMIResult } from '../../../models/BMIResult';
import { heading, disclaimer } from '../dashboardUi';

interface BMIPageProps {
  height: string;
  setHeight: Dispatch<SetStateAction<string>>;
  weight: string;
  setWeight: Dispatch<SetStateAction<string>>;
  bmiResult: BMIResult | null;
  bmiNumber: number | null;
  validBMI: boolean;
  bmiCategory: number;
  bmiColors: string[];
  bmiColor: string;
  resetBMI: () => void;
}

export default function BMIPage({
  height, setHeight, weight, setWeight, bmiResult,
  bmiNumber, validBMI, bmiCategory, bmiColors, bmiColor, resetBMI
}: BMIPageProps) {
  return (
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
  );
}
