export default function SpeedometerGauge({
  value = 0,
  label = "",
  valueText,
  sublabel = "",
  color = "var(--brand-accent, #4a2c33)",
  badge = "",
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = 58;
  const cx = 80;
  const cy = 76;
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center py-1">
      <svg
        viewBox="0 0 160 92"
        className="w-full max-w-[144px] overflow-visible"
        role="img"
        aria-label={`${label}: ${valueText ?? `${clamped}%`}`}
      >
        {/* Soft Track Arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="var(--brand-tint, rgba(74, 44, 51, 0.1))"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Animated Active Half-Circle Arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="10"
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
          cy={cy - 36}
          r="9"
          fill="var(--brand-tint, rgba(74, 44, 51, 0.1))"
        />
        <circle cx={cx} cy={cy - 36} r="3.5" fill={color} />

        {/* Central Value Readout */}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          className="fill-current text-[20px] font-black font-mono"
          style={{ fill: "var(--text-primary, #1f2937)" }}
        >
          {valueText ?? `${clamped}%`}
        </text>
      </svg>

      <div className="mt-1 w-full max-w-[180px] border-t border-plum/10 pt-1.5 text-center space-y-0.5">
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-label">
            {label}
          </span>
          {badge && (
            <span className="imlaa-badge px-1.5 py-0.5 text-[10px] font-bold">
              {badge}
            </span>
          )}
        </div>
        {sublabel && (
          <p className="text-[11px] text-muted-label leading-snug">{sublabel}</p>
        )}
      </div>
    </div>
  );
}
