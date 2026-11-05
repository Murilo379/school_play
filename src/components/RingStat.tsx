type RingStatProps = {
  value: number
  max?: number
  label?: string
  suffix?: string
  size?: number
  stroke?: number
  color?: string
  track?: string
}

export function RingStat({
  value,
  max = 100,
  label,
  suffix = '',
  size = 88,
  stroke = 8,
  color = 'url(#ringGradient)',
  track = 'rgba(23,19,31,0.08)',
}: RingStatProps) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const progress = Math.max(0, Math.min(1, value / max))

  return (
    <div className="ring-stat" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C24FA" />
            <stop offset="55%" stopColor="#5B2BF7" />
            <stop offset="100%" stopColor="#2A67F8" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={track}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <span className="ring-stat__value">
        <strong>
          {value}
          {suffix}
        </strong>
        {label ? <span>{label}</span> : null}
      </span>
    </div>
  )
}
