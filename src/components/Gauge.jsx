export default function Gauge({ value, max, label, unit, color = '#4ade80' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className="gauge">
      <div className="gauge-bar">
        <div className="gauge-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="gauge-meta">
        <span>{label}</span>
        <span>
          {value}
          {unit} / {max}
          {unit}
        </span>
      </div>
    </div>
  )
}
