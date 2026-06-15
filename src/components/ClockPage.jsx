import { useApp } from '../store.jsx';
import { Clock, LogIn, LogOut, Timer } from 'lucide-react';
import { format, differenceInMinutes } from 'date-fns';
import { useState, useEffect } from 'react';

export default function ClockPage() {
  const { currentUser, clockEntries, clockIn, clockOut, getTodayEntry, getLastEntry } = useApp();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const activeEntry = getTodayEntry(currentUser.id);
  const todayEntries = clockEntries.filter(e => e.userId === currentUser.id && e.date === now.toISOString().slice(0, 10));
  const weekEntries = clockEntries.filter(e => e.userId === currentUser.id);

  function calcHours(inTime, outTime) {
    const mins = differenceInMinutes(new Date(outTime), new Date(inTime));
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  }

  function liveElapsed() {
    if (!activeEntry) return null;
    const mins = differenceInMinutes(now, new Date(activeEntry.clockIn));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const s = Math.floor((now - new Date(activeEntry.clockIn)) / 1000) % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  const totalTodayMins = todayEntries
    .filter(e => e.clockOut)
    .reduce((sum, e) => sum + differenceInMinutes(new Date(e.clockOut), new Date(e.clockIn)), 0);

  return (
    <div>
      <h1 className="page-title">Clock In / Out</h1>
      <p className="page-subtitle">Track your working hours</p>

      {/* Clock display */}
      <div className="card" style={{ padding: 32, textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--accent)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-2px' }}>
          {format(now, 'HH:mm:ss')}
        </div>
        <div style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: 14 }}>
          {format(now, 'EEEE, d MMMM yyyy')}
        </div>

        {activeEntry ? (
          <div>
            <div style={{ background: 'var(--blue-pale)', borderRadius: 12, padding: '16px 24px', marginBottom: 24, display: 'inline-block' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--blue)', fontWeight: 700, marginBottom: 4 }}>
                <Timer size={18} /> Currently clocked in
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--blue)', fontVariantNumeric: 'tabular-nums' }}>{liveElapsed()}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Since {format(new Date(activeEntry.clockIn), 'HH:mm')}</div>
            </div>
            <br />
            <button className="btn-danger" style={{ fontSize: 16, padding: '14px 40px', display: 'inline-flex', alignItems: 'center', gap: 10 }} onClick={() => clockOut(activeEntry.id)}>
              <LogOut size={18} /> Clock Out
            </button>
          </div>
        ) : (
          <div>
            {todayEntries.length > 0 && (
              <div style={{ color: 'var(--green)', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontWeight: 600 }}>
                Total today: {Math.floor(totalTodayMins / 60)}h {totalTodayMins % 60}m
              </div>
            )}
            <button className="btn-primary" style={{ fontSize: 16, padding: '14px 40px', display: 'inline-flex', alignItems: 'center', gap: 10 }} onClick={() => clockIn(currentUser.id)}>
              <LogIn size={18} /> Clock In
            </button>
          </div>
        )}
      </div>

      {/* Today's entries */}
      {todayEntries.length > 0 && (
        <div className="card" style={{ padding: 20, marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>Today's Sessions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {todayEntries.map((e, i) => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', background: 'var(--bg)', borderRadius: 8 }}>
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: 600 }}>Session {i + 1}</span>
                  <span style={{ color: 'var(--text-muted)', marginLeft: 12, fontSize: 13 }}>
                    {format(new Date(e.clockIn), 'HH:mm')} — {e.clockOut ? format(new Date(e.clockOut), 'HH:mm') : 'ongoing'}
                  </span>
                </div>
                {e.clockOut && (
                  <span className="badge badge-green">{calcHours(e.clockIn, e.clockOut)}</span>
                )}
                {!e.clockOut && (
                  <span className="badge badge-blue">Active</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {weekEntries.length > 0 && (
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>Recent History</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[...new Set(weekEntries.map(e => e.date))].slice(0, 7).map(date => {
              const dayEntries = weekEntries.filter(e => e.date === date);
              const dayMins = dayEntries.filter(e => e.clockOut).reduce((sum, e) => sum + differenceInMinutes(new Date(e.clockOut), new Date(e.clockIn)), 0);
              return (
                <div key={date} style={{ display: 'flex', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ flex: 1, color: 'var(--text-muted)', fontSize: 13 }}>{format(new Date(date + 'T12:00:00'), 'EEE, d MMM')}</span>
                  <span style={{ fontWeight: 600 }}>{Math.floor(dayMins / 60)}h {dayMins % 60}m</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
