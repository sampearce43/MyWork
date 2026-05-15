export default function Sparkline({ data, width = 160, height = 40, stroke = '#4ade80' }) {
  if (!data?.length) return null
  const vs = data.map((d) => d.v)
  const min = Math.min(...vs)
  const max = Math.max(...vs)
  const range = max - min || 1
  const step = width / (data.length - 1)
  const points = data
    .map((d, i) => `${(i * step).toFixed(1)},${(height - ((d.v - min) / range) * height).toFixed(1)}`)
    .join(' ')
  return (
    <svg width={width} height={height} className="sparkline" aria-hidden="true">
      <polyline fill="none" stroke={stroke} strokeWidth="1.6" points={points} />
    </svg>
  )
}
