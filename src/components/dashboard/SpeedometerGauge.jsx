export default function SpeedometerGauge({
  value = 0,
  label = "",
  valueText,
  color = "var(--brand-accent, #4a2c33)",
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = 68;
  const cx = 92;
  const cy = 88;
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center py-2">
      <svg
        viewBox="0 0 184 104"
        className="w-full max-w-[184px] overflow-visible"
        role="img"
        aria-label={`${label}: ${valueText ?? `${clamped}%`}`}
      >
        {/* Soft Track Arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="var(--brand-tint, rgba(74, 44, 51, 0.1))"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Animated Active Half-Circle Arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={arcLength}
          strokeDashoffset={dashOffset}
          style={{
            transition: "stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />

        {/* Soft Tinted Top Indicator Dot */}
        <circle
          cx={cx}
          cy={cy - 42}
          r="11"
          fill="var(--brand-tint, rgba(74, 44, 51, 0.1))"
        />
        <circle cx={cx} cy={cy - 42} r="4" fill={color} />

        {/* Central Value Readout */}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          className="fill-current text-[24px] font-black font-mono"
          style={{ fill: "var(--text-primary, #1f2937)" }}
        >
          {valueText ?? `${clamped}%`}
        </text>
      </svg>

      {label && (
        <div className="mt-2 w-full max-w-[184px] border-t border-plum/10 pt-2 text-center">
          <span className="text-xs uppercase tracking-wider text-muted-label">
            {label}
          </span>
        </div>
      )}
    </div>
  );
}
