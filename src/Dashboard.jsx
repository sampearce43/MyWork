import { useEffect, useState } from 'react'
import { devices as initial, alerts } from './mockData'
import Sparkline from './components/Sparkline'
import Gauge from './components/Gauge'
import './Dashboard.css'

const statusColor = { ok: '#4ade80', warn: '#facc15', crit: '#f87171' }

function jitter(d) {
  const last = d.history[d.history.length - 1].v
  const delta = (Math.random() - 0.5) * Math.max(0.2, Math.abs(last) * 0.02)
  const v = +(last + delta).toFixed(2)
  const history = [...d.history.slice(1), { t: Date.now(), v }]
  return { ...d, value: v, history }
}

export default function Dashboard() {
  const [data, setData] = useState(initial)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => {
      setData((cur) => ({
        ...cur,
        fridges: cur.fridges.map(jitter),
        fuel: cur.fuel.map(jitter),
        solar: cur.solar.map(jitter),
        batteries: cur.batteries.map(jitter),
      }))
      setNow(new Date())
    }, 3000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="dash">
      <header className="dash-header">
        <div>
          <h1>Site Operations</h1>
          <p className="muted">Modbus + Hikvision · live · {now.toLocaleTimeString()}</p>
        </div>
        <div className="legend">
          <span className="dot" style={{ background: statusColor.ok }} /> ok
          <span className="dot" style={{ background: statusColor.warn }} /> warn
          <span className="dot" style={{ background: statusColor.crit }} /> crit
        </div>
      </header>

      <section className="grid">
        <Panel title="Fridges & Freezers">
          {data.fridges.map((f) => (
            <Card key={f.id} status={f.status}>
              <div className="card-top">
                <span className="name">{f.name}</span>
                <span className="val">
                  {f.value}
                  {f.unit}
                </span>
              </div>
              <Sparkline data={f.history} stroke={statusColor[f.status]} />
              <div className="muted small">
                target {f.min} to {f.max}
                {f.unit}
              </div>
            </Card>
          ))}
        </Panel>

        <Panel title="Fuel">
          {data.fuel.map((f) => (
            <Card key={f.id} status={f.status}>
              <div className="card-top">
                <span className="name">{f.name}</span>
                <span className="val">
                  {Math.round((f.value / f.capacity) * 100)}%
                </span>
              </div>
              <Gauge value={f.value} max={f.capacity} unit={f.unit} label="level" color={statusColor[f.status]} />
            </Card>
          ))}
        </Panel>

        <Panel title="Solar">
          {data.solar.map((s) => (
            <Card key={s.id} status={s.status}>
              <div className="card-top">
                <span className="name">{s.name}</span>
                <span className="val">
                  {s.value} {s.unit}
                </span>
              </div>
              <Sparkline data={s.history} stroke={statusColor[s.status]} />
              <div className="muted small">today: {s.todayKwh} kWh · capacity {s.capacity}kW</div>
            </Card>
          ))}
        </Panel>

        <Panel title="Batteries">
          {data.batteries.map((b) => (
            <Card key={b.id} status={b.status}>
              <div className="card-top">
                <span className="name">{b.name}</span>
                <span className="val">
                  {b.value}
                  {b.unit}
                </span>
              </div>
              <Gauge value={b.value} max={100} unit="%" label={`${b.voltage}V`} color={statusColor[b.status]} />
            </Card>
          ))}
        </Panel>

        <Panel title="Cameras" wide>
          <div className="cam-grid">
            {data.cameras.map((c) => (
              <div key={c.id} className={`cam ${c.online ? '' : 'offline'}`}>
                <div className="cam-preview">{c.online ? 'LIVE' : 'OFFLINE'}</div>
                <div className="cam-meta">
                  <strong>{c.name}</strong>
                  <span className="muted small">{c.lastEvent}</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Alerts" wide>
          <ul className="alerts">
            {alerts.map((a) => (
              <li key={a.id} className={`alert ${a.sev}`}>
                <span className="alert-dot" style={{ background: statusColor[a.sev === 'crit' ? 'crit' : 'warn'] }} />
                <div>
                  <strong>{a.source}</strong> — {a.msg}
                </div>
                <span className="muted small">{a.at}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </section>

      <footer className="muted small dash-footer">
        Prototype · mock data · backend poller (pymodbus + Hikvision ISAPI) not yet wired
      </footer>
    </div>
  )
}

function Panel({ title, children, wide }) {
  return (
    <section className={`panel ${wide ? 'wide' : ''}`}>
      <h2>{title}</h2>
      <div className="panel-body">{children}</div>
    </section>
  )
}

function Card({ children, status }) {
  return (
    <div className="card" style={{ borderLeftColor: statusColor[status] || '#888' }}>
      {children}
    </div>
  )
}
