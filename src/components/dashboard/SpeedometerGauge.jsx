export default function SpeedometerGauge({
  value = 0,
  label = "",
  valueText,
  sublabel = "",
  color = "var(--brand-accent, #6d4e56)",
  badge = "",
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = 84;
  const cx = 110;
  const cy = 108;
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength * (1 - clamped / 100);
  const needleAngle = -90 + (clamped / 100) * 180;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 220 132"
        className="w-full max-w-[230px] overflow-visible"
        role="img"
        aria-label={`${label}: ${valueText ?? `${clamped}%`}`}
      >
        {/* Subtle Speedometer Tick Marks */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const deg = -180 + (tick / 100) * 180;
          const rad = (deg * Math.PI) / 180;
          const rOuter = 96;
          const rInner = 90;
          const x1 = cx + rInner * Math.cos(rad);
          const y1 = cy + rInner * Math.sin(rad);
          const x2 = cx + rOuter * Math.cos(rad);
          const y2 = cy + rOuter * Math.sin(rad);
          return (
            <line
              key={tick}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--text-muted, #6b7280)"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        })}

        {/* Track Arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="var(--brand-tint, rgba(109, 78, 86, 0.12))"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Animated Active Arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={arcLength}
          strokeDashoffset={dashOffset}
          style={{
            transition: "stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />

        {/* Needle Pointer */}
        <g
          transform={`rotate(${needleAngle} ${cx} ${cy})`}
          style={{
            transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={cy - 62}
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r="6.5" fill={color} />
          <circle cx={cx} cy={cy} r="2.8" fill="var(--surface-1, #ffffff)" />
        </g>

        {/* Central Value Readout */}
        <text
          x={cx}
          y={cy - 24}
          textAnchor="middle"
          className="fill-current text-[24px] font-black font-mono"
          style={{ fill: "var(--text-primary, #1f2937)" }}
        >
          {valueText ?? `${clamped}%`}
        </text>
      </svg>

      <div className="-mt-1 text-center space-y-1">
        <div className="flex items-center justify-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-label">
            {label}
          </span>
          {badge && (
            <span className="imlaa-badge px-2 py-0.5 text-[10px] font-bold">
              {badge}
            </span>
          )}
        </div>
        {sublabel && (
          <p className="text-xs text-muted-label">{sublabel}</p>
        )}
      </div>
    </div>
  );
}
