import { useState } from 'react';
import { useApp } from '../store.jsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths, isWithinInterval, parseISO } from 'date-fns';

const COLORS = ['#2d6a4f', '#2563eb', '#d97706', '#7c3aed', '#dc2626'];

export default function HolidayCalendar() {
  const { holidays, users, getUser } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const approvedHolidays = holidays.filter(h => h.status === 'approved');

  function getHolidaysForDay(date) {
    return approvedHolidays.filter(h => {
      const start = parseISO(h.startDate);
      const end = parseISO(h.endDate);
      return isWithinInterval(date, { start, end });
    });
  }

  function userColor(userId) {
    const idx = users.findIndex(u => u.id === userId);
    return COLORS[idx % COLORS.length];
  }

  function renderCalendar() {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const rows = [];
    let day = calStart;

    while (day <= calEnd) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        const d = day;
        const isCurrentMonth = isSameMonth(d, monthStart);
        const isToday = isSameDay(d, new Date());
        const dayHols = getHolidaysForDay(d);

        week.push(
          <td key={d.toString()} style={{
            border: '1px solid var(--border)',
            padding: '6px',
            verticalAlign: 'top',
            minHeight: 72,
            background: isToday ? '#f0fdf4' : 'white',
            opacity: isCurrentMonth ? 1 : 0.35,
          }}>
            <div style={{
              fontSize: 13, fontWeight: isToday ? 700 : 400,
              color: isToday ? 'var(--green)' : 'var(--text)',
              marginBottom: 4,
              width: 24, height: 24,
              background: isToday ? 'var(--green)' : 'transparent',
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: isToday ? 'white' : 'var(--text)',
            }}>
              {format(d, 'd')}
            </div>
            {dayHols.slice(0, 2).map(h => {
              const user = getUser(h.userId);
              return (
                <div key={h.id} style={{
                  background: userColor(h.userId),
                  color: 'white',
                  borderRadius: 4,
                  padding: '2px 5px',
                  fontSize: 11,
                  fontWeight: 600,
                  marginBottom: 2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {user?.name.split(' ')[0]}
                </div>
              );
            })}
            {dayHols.length > 2 && (
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>+{dayHols.length - 2} more</div>
            )}
          </td>
        );
        day = addDays(day, 1);
      }
      rows.push(<tr key={day.toString()}>{week}</tr>);
    }
    return rows;
  }

  return (
    <div>
      <h1 className="page-title">Holiday Calendar</h1>
      <p className="page-subtitle">View all approved team holidays</p>

      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        {users.map((u, i) => (
          <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: COLORS[i % COLORS.length] }} />
            {u.name}
          </div>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Month nav */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} style={{ background: 'none', padding: 6, borderRadius: 8, color: 'var(--text-muted)' }}>
            <ChevronLeft size={20} />
          </button>
          <h2 style={{ fontWeight: 700, fontSize: 18, color: 'var(--accent)' }}>
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} style={{ background: 'none', padding: 6, borderRadius: 8, color: 'var(--text-muted)' }}>
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Calendar grid */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <thead>
              <tr>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                  <th key={d} style={{ padding: '8px 6px', textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>{renderCalendar()}</tbody>
          </table>
        </div>
      </div>

      {/* Upcoming list */}
      <div className="card" style={{ padding: 24, marginTop: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--accent)' }}>All Approved Holidays</h2>
        {approvedHolidays.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No approved holidays.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[...approvedHolidays].sort((a, b) => a.startDate.localeCompare(b.startDate)).map(h => {
              const user = getUser(h.userId);
              return (
                <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: userColor(h.userId), flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600 }}>{user?.name}</span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: 10, fontSize: 13 }}>
                      {format(parseISO(h.startDate), 'd MMM yyyy')} — {format(parseISO(h.endDate), 'd MMM yyyy')} · {h.days} day{h.days !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {h.reason && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{h.reason}</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
