import { useState } from 'react';

export default function TrendChart({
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

  const safeValues = values.length ? values : [0];
  const minimum = Math.min(...safeValues);
  const maximum = Math.max(...safeValues);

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
          {values.length ? values[values.length - 1] : "—"} {unit}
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
