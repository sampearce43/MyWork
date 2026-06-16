import { useApp } from '../store.jsx';
import { useState } from 'react';
import { FlameKindling, CheckCircle2, XCircle, Phone, Users, AlertTriangle, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

export default function FireRollCall() {
  const { users, clockEntries, holidays, sickness, currentUser } = useApp();
  const [checked, setChecked] = useState({});
  const [drillStarted, setDrillStarted] = useState(false);
  const [drillTime, setDrillTime] = useState(null);

  const today = new Date().toISOString().slice(0, 10);

  const clockedInToday = users.filter(u =>
    clockEntries.some(e => e.userId === u.id && e.date === today && !e.clockOut)
  );

  const onHolidayToday = users.filter(u =>
    holidays.some(h => h.userId === u.id && h.status === 'approved' && h.startDate <= today && h.endDate >= today)
  );

  const offSickToday = users.filter(u =>
    sickness.some(s => s.userId === u.id && s.startDate <= today && s.endDate >= today)
  );

  const expectedInBuilding = users.filter(u =>
    !onHolidayToday.find(h => h.id === u.id) &&
    !offSickToday.find(s => s.id === u.id)
  );

  const accounted = Object.values(checked).filter(Boolean).length;
  const total = expectedInBuilding.length;
  const allAccounted = accounted === total && total > 0;

  function startDrill() {
    setDrillStarted(true);
    setDrillTime(new Date());
    setChecked({});
  }

  function resetDrill() {
    setDrillStarted(false);
    setDrillTime(null);
    setChecked({});
  }

  function toggleChecked(userId) {
    setChecked(prev => ({ ...prev, [userId]: !prev[userId] }));
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
        <div style={{ background: '#fee2e2', padding: 10, borderRadius: 10 }}>
          <FlameKindling size={22} color="#dc2626" />
        </div>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Fire Roll Call</h1>
      </div>
      <p className="page-subtitle">Real-time evacuation headcount based on today's attendance</p>

      {/* Status banner */}
      <div style={{
        background: allAccounted ? 'var(--green-pale)' : drillStarted ? '#fee2e2' : 'var(--amber-pale)',
        border: `1px solid ${allAccounted ? 'var(--green-mid)' : drillStarted ? '#fecaca' : '#fde68a'}`,
        borderRadius: 12, padding: '16px 20px', marginBottom: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: allAccounted ? 'var(--accent)' : drillStarted ? '#991b1b' : '#78350f' }}>
            {!drillStarted && 'Ready for evacuation drill'}
            {drillStarted && !allAccounted && `⚠️ ${total - accounted} person${total - accounted !== 1 ? 's' : ''} unaccounted for`}
            {drillStarted && allAccounted && '✓ All staff accounted for'}
          </div>
          {drillStarted && (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
              Drill started at {format(drillTime, 'HH:mm')} · {accounted}/{total} confirmed
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {!drillStarted ? (
            <button className="btn-danger" onClick={startDrill} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FlameKindling size={16} /> Start Roll Call
            </button>
          ) : (
            <button onClick={resetDrill} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'white', border: '1.5px solid var(--border)', padding: '8px 14px', borderRadius: 8, fontWeight: 600, fontSize: 13 }}>
              <RefreshCw size={14} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 24 }}>
        <MiniCard label="Expected In" value={expectedInBuilding.length} color="var(--accent)" bg="var(--green-pale)" />
        <MiniCard label="On Holiday" value={onHolidayToday.length} color="#1e40af" bg="var(--blue-pale)" />
        <MiniCard label="Off Sick" value={offSickToday.length} color="#991b1b" bg="var(--red-pale)" />
        {drillStarted && <MiniCard label="Accounted For" value={`${accounted}/${total}`} color="var(--green)" bg="var(--green-pale)" />}
      </div>

      {/* Expected in building */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={16} /> Expected In Building Today ({expectedInBuilding.length})
        </h2>
        {expectedInBuilding.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No staff expected in today.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {expectedInBuilding.map(u => {
              const isClockedIn = clockedInToday.find(c => c.id === u.id);
              const isChecked = checked[u.id];
              return (
                <div key={u.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                  borderRadius: 10, background: drillStarted && isChecked ? 'var(--green-pale)' : 'var(--bg)',
                  border: `1.5px solid ${drillStarted && isChecked ? 'var(--green-mid)' : 'var(--border)'}`,
                  transition: 'all 0.15s',
                }}>
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: drillStarted && isChecked ? 'var(--green)' : 'var(--green-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: drillStarted && isChecked ? 'white' : 'var(--accent)', fontSize: 13, flexShrink: 0 }}>
                    {u.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{u.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {u.department}
                      {isClockedIn && <span style={{ marginLeft: 8, color: 'var(--green)', fontWeight: 600 }}>· Clocked in</span>}
                    </div>
                  </div>
                  {drillStarted ? (
                    <button
                      onClick={() => toggleChecked(u.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8,
                        fontWeight: 600, fontSize: 13,
                        background: isChecked ? 'var(--green)' : 'white',
                        color: isChecked ? 'white' : 'var(--text-muted)',
                        border: `1.5px solid ${isChecked ? 'var(--green)' : 'var(--border)'}`,
                      }}
                    >
                      {isChecked ? <><CheckCircle2 size={14} /> Accounted</> : 'Mark Safe'}
                    </button>
                  ) : (
                    <span className={`badge ${isClockedIn ? 'badge-green' : 'badge-gray'}`}>
                      {isClockedIn ? 'Clocked In' : 'Not Yet In'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Not in today */}
      {(onHolidayToday.length > 0 || offSickToday.length > 0) && (
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>Not In Today</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {onHolidayToday.map(u => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--blue-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#1e40af', fontSize: 12 }}>
                  {u.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div style={{ flex: 1 }}><span style={{ fontWeight: 600 }}>{u.name}</span><span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: 12 }}>{u.department}</span></div>
                <span className="badge badge-blue">On Holiday</span>
              </div>
            ))}
            {offSickToday.map(u => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--red-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#991b1b', fontSize: 12 }}>
                  {u.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div style={{ flex: 1 }}><span style={{ fontWeight: 600 }}>{u.name}</span><span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: 12 }}>{u.department}</span></div>
                <span className="badge badge-red">Off Sick</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MiniCard({ label, value, color, bg }) {
  return (
    <div className="card" style={{ padding: '14px 16px' }}>
      <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
    </div>
  );
}
