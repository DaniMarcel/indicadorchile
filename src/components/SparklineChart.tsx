import { formatDateShortCL, formatIndicatorValue } from "@/lib/data/format";
import type { IndicatorUnit, SeriesPoint } from "@/lib/data/types";
import styles from "./SparklineChart.module.css";

interface SparklineChartProps {
  points: SeriesPoint[]; // newest-first or oldest-first, sorted internally
  unit: IndicatorUnit;
  decimals?: number;
  label: string;
  variant?: "compact" | "detailed";
}

export function SparklineChart({
  points,
  unit,
  decimals = 2,
  label,
  variant = "compact",
}: SparklineChartProps) {
  const chronological = [...points].sort((a, b) => a.fecha.localeCompare(b.fecha));
  if (chronological.length < 2) {
    return null;
  }

  const values = chronological.map((p) => p.valor);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  if (variant === "compact") {
    const width = 220;
    const height = 48;
    const padX = 4;
    const padY = 6;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const coords = chronological.map((pt, i) => {
      const x = padX + (i / (chronological.length - 1)) * innerW;
      const y = padY + innerH - ((pt.valor - minVal) / range) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const first = chronological[0];
    const last = chronological[chronological.length - 1];
    const isPositive = last.valor >= first.valor;
    const strokeColor = isPositive ? "#0d3b2e" : "#9f2626";
    const fillColor = isPositive ? "rgba(13, 59, 46, 0.10)" : "rgba(159, 38, 38, 0.10)";
    const areaPath = `M ${coords[0]} L ${coords.join(" L ")} L ${(padX + innerW).toFixed(1)},${(height - padY).toFixed(1)} L ${padX.toFixed(1)},${(height - padY).toFixed(1)} Z`;

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={styles.compactSvg}
        role="img"
        aria-label={label}
      >
        <path d={areaPath} fill={fillColor} />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={coords.join(" ")}
        />
      </svg>
    );
  }

  // Detailed broadsheet chart
  const width = 760;
  const height = 240;
  const padL = 78;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const coords = chronological.map((pt, i) => {
    const x = padL + (i / (chronological.length - 1)) * innerW;
    const y = padT + innerH - ((pt.valor - minVal) / range) * innerH;
    return { x, y, pt };
  });

  const linePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const areaPath = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)} L ${coords
    .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" L ")} L ${(padL + innerW).toFixed(1)},${(padT + innerH).toFixed(1)} L ${padL.toFixed(
    1
  )},${(padT + innerH).toFixed(1)} Z`;

  const midVal = minVal + range / 2;
  const yTicks = [
    { val: maxVal, y: padT },
    { val: midVal, y: padT + innerH / 2 },
    { val: minVal, y: padT + innerH },
  ];

  const firstPt = chronological[0];
  const midPt = chronological[Math.floor(chronological.length / 2)];
  const lastPt = chronological[chronological.length - 1];

  return (
    <div className={styles.detailedWrap}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={styles.detailedSvg}
        role="img"
        aria-label={label}
      >
        {yTicks.map((t, idx) => (
          <g key={idx}>
            <line
              x1={padL}
              x2={width - padR}
              y1={t.y}
              y2={t.y}
              stroke="#dcd9ce"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={padL - 8}
              y={t.y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#5c6a64"
              fontFamily="var(--font-mono)"
            >
              {formatIndicatorValue(t.val, unit, decimals)}
            </text>
          </g>
        ))}

        <path d={areaPath} fill="rgba(13, 59, 46, 0.09)" />
        <polyline
          fill="none"
          stroke="#0d3b2e"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={linePoints}
        />

        <circle
          cx={coords[coords.length - 1].x}
          cy={coords[coords.length - 1].y}
          r="4.5"
          fill="#b47b1e"
          stroke="#ffffff"
          strokeWidth="1.5"
        />

        <text
          x={padL}
          y={height - 10}
          textAnchor="start"
          fontSize="11"
          fill="#5c6a64"
          fontFamily="var(--font-sans)"
        >
          {formatDateShortCL(firstPt.fecha)}
        </text>
        <text
          x={padL + innerW / 2}
          y={height - 10}
          textAnchor="middle"
          fontSize="11"
          fill="#5c6a64"
          fontFamily="var(--font-sans)"
        >
          {formatDateShortCL(midPt.fecha)}
        </text>
        <text
          x={width - padR}
          y={height - 10}
          textAnchor="end"
          fontSize="11"
          fill="#1c2421"
          fontWeight="600"
          fontFamily="var(--font-sans)"
        >
          {formatDateShortCL(lastPt.fecha)}
        </text>
      </svg>
    </div>
  );
}
