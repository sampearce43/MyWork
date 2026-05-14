import { useState, useEffect, useRef, useCallback } from 'react'
import * as XLSX from 'xlsx'
import './App.css'

// ── Default demo data ─────────────────────────────────────────────────────────
const DEFAULT_DATA = {
  biodieselLitres:    { value: 48320,  goal: 60000,  unit: 'L',   trend: +12.4 },
  solarKwh:          { value: 127450, goal: 150000, unit: 'kWh', trend: +8.7  },
  solarKwLive:       { value: 42.3,   goal: null,   unit: 'kW',  trend: null  },
  treesPlanted:      { value: 1842,   goal: 2500,   unit: '',    trend: +6.2  },
  co2Offset:         { value: 234.6,  goal: 300,    unit: 't',   trend: +9.1  },
  wasteRecycled:     { value: 87.4,   goal: 95,     unit: '%',   trend: +3.2  },
  waterSaved:        { value: 312000, goal: 400000, unit: 'L',   trend: -1.4  },
  renewablePercent:  { value: 68,     goal: 100,    unit: '%',   trend: +5.8  },
}

const MONTHLY_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const DEFAULT_MONTHLY = {
  solar:   [8200, 9400, 11200, 13800, 15600, 18100, 17900, 16400, 13200, 10800, 9100, 7800],
  biodiesel:[3200,3600, 3900,  4100,  4200,  4400,  4500,  4300,  4100,  3900, 3700, 3520],
}

// ── Animated counter hook ────────────────────────────────────────────────────
function useAnimatedValue(target, duration = 1200) {
  const [display, setDisplay] = useState(target)
  const rafRef = useRef(null)
  const startRef = useRef(null)
  const fromRef = useRef(target)

  useEffect(() => {
    const from = fromRef.current
    const to = target
    if (from === to) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    startRef.current = null

    function step(ts) {
      if (!startRef.current) startRef.current = ts
      const pct = Math.min((ts - startRef.current) / duration, 1)
      const eased = 1 - Math.pow(1 - pct, 3)
      setDisplay(from + (to - from) * eased)
      if (pct < 1) rafRef.current = requestAnimationFrame(step)
      else fromRef.current = to
    }
    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration])

  return display
}

// ── Format number ─────────────────────────────────────────────────────────────
function fmt(n, unit) {
  if (unit === '%') return n.toFixed(1)
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M'
  if (n >= 1_000)     return Math.round(n).toLocaleString()
  return n.toFixed(1)
}

// ── Metric card component ─────────────────────────────────────────────────────
function MetricCard({ emoji, label, value, unit, goal, trend, color, sub }) {
  const animated = useAnimatedValue(value)
  const pct = goal ? Math.min((value / goal) * 100, 100) : null
  const trendSign = trend > 0 ? '↑' : trend < 0 ? '↓' : '—'
  const trendClass = trend > 0 ? 'up' : trend < 0 ? 'down' : 'neutral'
  const barColors = {
    green: '#22c55e', amber: '#f59e0b', blue: '#3b82f6',
    teal: '#14b8a6', purple: '#a855f7', rose: '#f43f5e',
  }

  return (
    <div className={`metric-card ${color}`}>
      <div className="card-icon-row">
        <span className="card-emoji">{emoji}</span>
        {trend !== null && (
          <span className={`card-trend ${trendClass}`}>
            {trendSign} {Math.abs(trend).toFixed(1)}%
          </span>
        )}
      </div>
      <div className="card-value">
        {fmt(animated, unit)}<span className="card-unit">{unit}</span>
      </div>
      <div className="card-label">{label}</div>
      {sub && <div className="card-sub">{sub}</div>}
      {pct !== null && (
        <div className="card-progress">
          <div className="card-progress-track">
            <div
              className="card-progress-fill"
              style={{ width: `${pct}%`, background: barColors[color] }}
            />
          </div>
          <div className="card-progress-label">
            <span>0</span>
            <span>Goal: {fmt(goal, unit)}{unit}</span>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Simple bar chart ──────────────────────────────────────────────────────────
function BarChart({ monthly }) {
  const maxVal = Math.max(...monthly.solar, ...monthly.biodiesel)
  const W = 660, H = 180, PAD = { top: 10, bottom: 28, left: 10, right: 10 }
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const n = 12
  const groupW = innerW / n
  const barW = groupW * 0.3

  return (
    <div className="bar-chart">
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: W, display: 'block' }}>
        {monthly.solar.map((s, i) => {
          const x = PAD.left + i * groupW
          const bH_s = (s / maxVal) * innerH
          const bH_b = (monthly.biodiesel[i] / maxVal) * innerH
          return (
            <g key={i}>
              <rect
                x={x + groupW / 2 - barW - 1}
                y={PAD.top + innerH - bH_s}
                width={barW} height={bH_s}
                rx={3} fill="#22c55e" opacity={0.85}
              />
              <rect
                x={x + groupW / 2 + 1}
                y={PAD.top + innerH - bH_b}
                width={barW} height={bH_b}
                rx={3} fill="#f59e0b" opacity={0.85}
              />
              <text
                x={x + groupW / 2} y={H - 4}
                textAnchor="middle" fontSize={9} fill="#9ca3af"
              >
                {MONTHLY_LABELS[i]}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// ── Excel parser ──────────────────────────────────────────────────────────────
function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 })
        resolve(rows)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

function rowsToData(rows) {
  const map = {}
  rows.slice(1).forEach(([key, value, goal, trend]) => {
    if (key) map[key] = {
      value: Number(value) || 0,
      goal: goal ? Number(goal) : null,
      trend: trend !== undefined && trend !== '' ? Number(trend) : null,
    }
  })
  return map
}

function rowsToMonthly(rows) {
  const solarRow     = rows.find(r => String(r[0]).toLowerCase().includes('solar'))
  const biodieselRow = rows.find(r => String(r[0]).toLowerCase().includes('biodiesel'))
  if (!solarRow || !biodieselRow) return null
  return {
    solar:    solarRow.slice(1, 13).map(Number),
    biodiesel: biodieselRow.slice(1, 13).map(Number),
  }
}

// ── Excel template generator ──────────────────────────────────────────────────
function downloadTemplate() {
  const metricsSheet = [
    ['key', 'value', 'goal', 'trend_%'],
    ['biodieselLitres',   48320, 60000,   12.4],
    ['solarKwh',         127450, 150000,   8.7],
    ['solarKwLive',        42.3, null,    null],
    ['treesPlanted',       1842, 2500,     6.2],
    ['co2Offset',         234.6, 300,      9.1],
    ['wasteRecycled',      87.4, 95,       3.2],
    ['waterSaved',       312000, 400000,  -1.4],
    ['renewablePercent',    68,  100,      5.8],
  ]
  const monthlySheet = [
    ['metric', 'Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    ['solar (kWh)',    8200, 9400,11200,13800,15600,18100,17900,16400,13200,10800, 9100, 7800],
    ['biodiesel (L)', 3200, 3600, 3900, 4100, 4200, 4400, 4500, 4300, 4100, 3900, 3700, 3520],
  ]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(metricsSheet), 'Metrics')
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(monthlySheet), 'Monthly')
  XLSX.utils.writeFile(wb, 'sustainability-template.xlsx')
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(DEFAULT_DATA)
  const [monthly, setMonthly] = useState(DEFAULT_MONTHLY)
  const [fileName, setFileName] = useState(null)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const fileInputRef = useRef(null)

  // Simulate live solar fluctuation every 5s
  useEffect(() => {
    const id = setInterval(() => {
      setData(prev => ({
        ...prev,
        solarKwLive: {
          ...prev.solarKwLive,
          value: Math.max(0, +(prev.solarKwLive.value + (Math.random() - 0.48) * 2.5).toFixed(1)),
        },
      }))
    }, 5000)
    return () => clearInterval(id)
  }, [])

  const handleFile = useCallback(async (file) => {
    if (!file) return
    setError(null)
    try {
      const rows = await parseExcel(file)

      // Check which sheet we're dealing with (Metrics sheet = first sheet)
      const newMetrics = rowsToData(rows)
      const hasData = Object.keys(newMetrics).length > 0

      setFileName(file.name)
      setLastUpdated(new Date())

      if (hasData) {
        setData(prev => {
          const merged = { ...prev }
          Object.entries(newMetrics).forEach(([k, v]) => {
            if (merged[k]) merged[k] = { ...merged[k], ...v }
          })
          return merged
        })
      }

      // Try monthly sheet
      const wb = await new Promise((res, rej) => {
        const r = new FileReader()
        r.onload = e => res(XLSX.read(e.target.result, { type: 'array' }))
        r.onerror = rej
        r.readAsArrayBuffer(file)
      })
      if (wb.SheetNames.length > 1) {
        const ws2 = wb.Sheets[wb.SheetNames[1]]
        const rows2 = XLSX.utils.sheet_to_json(ws2, { header: 1 })
        const m = rowsToMonthly(rows2)
        if (m) setMonthly(m)
      }
    } catch (e) {
      setError('Could not read the Excel file. Make sure it matches the template format.')
    }
  }, [])

  const onInputChange = (e) => handleFile(e.target.files[0])
  const onDrop = (e) => {
    e.preventDefault()
    handleFile(e.dataTransfer.files[0])
  }

  const d = data
  const now = lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return (
    <div className="page">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <h1>🌱 Sustainability Tracker</h1>
          <p className="header-subtitle">Real-time environmental impact dashboard</p>
          <span className="live-badge">
            <span className="live-dot" />
            Live
          </span>
        </div>
      </header>

      {/* Main */}
      <main className="main">

        {/* Upload bar */}
        <label
          className="upload-bar"
          onDrop={onDrop}
          onDragOver={e => e.preventDefault()}
          htmlFor="xlsx-input"
        >
          <span className="upload-icon">📊</span>
          <div className="upload-text">
            <strong>Update data from Excel</strong>
            <span>
              {fileName ? `Loaded: ${fileName}` : 'Drop your .xlsx file here or click to browse'}
            </span>
          </div>
          <button
            type="button"
            className="template-link"
            onClick={e => { e.preventDefault(); downloadTemplate() }}
          >
            Download template
          </button>
          <span className="upload-btn">Choose File</span>
          <input
            id="xlsx-input"
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={onInputChange}
          />
        </label>

        {error && <div className="error-banner">⚠️ {error}</div>}

        <div className="last-updated">Last updated: {now}</div>

        {/* Energy metrics */}
        <div className="section-title">⚡ Energy</div>
        <div className="metric-grid">
          <MetricCard
            emoji="☀️" label="Solar Generated (YTD)"
            value={d.solarKwh.value} unit="kWh"
            goal={d.solarKwh.goal} trend={d.solarKwh.trend}
            color="amber"
            sub={`${fmt(d.solarKwh.value / 1000, '')} MWh total`}
          />
          <MetricCard
            emoji="⚡" label="Live Solar Output"
            value={d.solarKwLive.value} unit="kW"
            goal={null} trend={null}
            color="amber"
            sub="Updates every 5 seconds"
          />
          <MetricCard
            emoji="🌿" label="Renewable Energy Mix"
            value={d.renewablePercent.value} unit="%"
            goal={d.renewablePercent.goal} trend={d.renewablePercent.trend}
            color="green"
            sub="of total electricity use"
          />
          <MetricCard
            emoji="🚛" label="Biodiesel Used (YTD)"
            value={d.biodieselLitres.value} unit="L"
            goal={d.biodieselLitres.goal} trend={d.biodieselLitres.trend}
            color="green"
            sub="vs annual target"
          />
        </div>

        {/* Nature metrics */}
        <div className="section-title">🌳 Nature & Carbon</div>
        <div className="metric-grid">
          <MetricCard
            emoji="🌳" label="Trees Planted"
            value={d.treesPlanted.value} unit=""
            goal={d.treesPlanted.goal} trend={d.treesPlanted.trend}
            color="green"
            sub={`${d.treesPlanted.goal - d.treesPlanted.value} to go`}
          />
          <MetricCard
            emoji="💨" label="CO₂ Offset"
            value={d.co2Offset.value} unit="t"
            goal={d.co2Offset.goal} trend={d.co2Offset.trend}
            color="teal"
            sub="tonnes of carbon avoided"
          />
          <MetricCard
            emoji="♻️" label="Waste Recycled"
            value={d.wasteRecycled.value} unit="%"
            goal={d.wasteRecycled.goal} trend={d.wasteRecycled.trend}
            color="blue"
            sub="of total waste stream"
          />
          <MetricCard
            emoji="💧" label="Water Saved (YTD)"
            value={d.waterSaved.value} unit="L"
            goal={d.waterSaved.goal} trend={d.waterSaved.trend}
            color="blue"
            sub="vs baseline consumption"
          />
        </div>

        {/* Monthly chart */}
        <div className="chart-section">
          <div className="chart-header">
            <span className="chart-title">Monthly Performance</span>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-dot" style={{ background: '#22c55e' }} />
                Solar generation (kWh)
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: '#f59e0b' }} />
                Biodiesel used (L)
              </span>
            </div>
          </div>
          <BarChart monthly={monthly} />
        </div>

      </main>

      <footer className="footer">
        <strong>Sustainability Tracker</strong> · Data updates live from your Excel file
      </footer>
    </div>
  )
}
