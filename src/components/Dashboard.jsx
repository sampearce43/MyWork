import { useApp } from '../store.jsx';
import { Clock, Calendar, Stethoscope, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard({ setPage }) {
  const { currentUser, clockEntries, holidays, sickness, getUserHolidayUsed } = useApp();

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayEntry = clockEntries.find(e => e.userId === currentUser.id && e.date === todayStr);

  const myHolidays = holidays.filter(h => h.userId === currentUser.id);
  const pending = myHolidays.filter(h => h.status === 'pending').length;
  const used = getUserHolidayUsed(currentUser.id);
  const remaining = currentUser.holidayAllowance - used;

  const mySickness = sickness.filter(s => s.userId === currentUser.id);

  const upcomingHolidays = holidays
    .filter(h => h.status === 'approved' && h.startDate >= todayStr)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 3);

  function clockStatus() {
    if (!todayEntry) return { label: 'Not clocked in', color: 'var(--text-muted)', icon: <AlertCircle size={16} /> };
    if (todayEntry.clockOut) {
      const h = calcHours(todayEntry.clockIn, todayEntry.clockOut);
      return { label: `Worked ${h} today`, color: 'var(--green)', icon: <CheckCircle2 size={16} /> };
    }
    return { label: `Clocked in at ${format(new Date(todayEntry.clockIn), 'HH:mm')}`, color: 'var(--blue)', icon: <Clock size={16} /> };
  }

  const status = clockStatus();

  return (
    <div>
      <h1 className="page-title">Good {greeting()}, {currentUser.name.split(' ')[0]} 👋</h1>
      <p className="page-subtitle">{format(new Date(), 'EEEE, d MMMM yyyy')}</p>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard
          icon={<Clock size={20} color="var(--blue)" />}
          bg="var(--blue-pale)"
          label="Today's Status"
          value={<span style={{ display: 'flex', alignItems: 'center', gap: 6, color: status.color, fontSize: 13 }}>{status.icon}{status.label}</span>}
          action={() => setPage('clock')}
          actionLabel="Go to Clock"
        />
        <StatCard
          icon={<Calendar size={20} color="var(--green)" />}
          bg="var(--green-pale)"
          label="Holiday Remaining"
          value={<span style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)' }}>{remaining} <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>days</span></span>}
          sub={`${used} used of ${currentUser.holidayAllowance}`}
          action={() => setPage('holiday-request')}
          actionLabel="Request Holiday"
        />
        <StatCard
          icon={<AlertCircle size={20} color="var(--amber)" />}
          bg="var(--amber-pale)"
          label="Pending Requests"
          value={<span style={{ fontSize: 22, fontWeight: 800, color: '#92400e' }}>{pending}</span>}
          sub="holiday requests"
          action={() => setPage('holiday-request')}
          actionLabel="View"
        />
        <StatCard
          icon={<Stethoscope size={20} color="var(--red)" />}
          bg="var(--red-pale)"
          label="Sickness Records"
          value={<span style={{ fontSize: 22, fontWeight: 800, color: '#991b1b' }}>{mySickness.length}</span>}
          sub="this year"
          action={() => setPage('sickness')}
          actionLabel="View Forms"
        />
      </div>

      {/* Quick actions */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>Quick Actions</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button className="btn-primary" onClick={() => setPage('clock')}>Clock In / Out</button>
          <button className="btn-secondary" onClick={() => setPage('holiday-request')}>Request Holiday</button>
          <button className="btn-secondary" onClick={() => setPage('sickness')}>Report Sickness</button>
          <button className="btn-secondary" onClick={() => setPage('holiday-calendar')}>View Calendar</button>
        </div>
      </div>

      {/* Upcoming holidays */}
      <div className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--accent)' }}>Upcoming Team Holidays</h2>
        {upcomingHolidays.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No upcoming approved holidays.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {upcomingHolidays.map(h => <HolidayRow key={h.id} holiday={h} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, bg, label, value, sub, action, actionLabel }) {
  return (
    <div className="card" style={{ padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ background: bg, padding: 10, borderRadius: 10 }}>{icon}</div>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      <div>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
      {action && <button onClick={action} style={{ fontSize: 12, color: 'var(--green)', background: 'none', padding: 0, marginTop: 10, fontWeight: 600 }}>{actionLabel} →</button>}
    </div>
  );
}

function HolidayRow({ holiday }) {
  const { getUser } = useApp();
  const user = getUser(holiday.userId);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--green-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--accent)', fontSize: 12, flexShrink: 0 }}>
        {user?.name.split(' ').map(n => n[0]).join('')}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600 }}>{user?.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {format(new Date(holiday.startDate + 'T12:00:00'), 'd MMM')} — {format(new Date(holiday.endDate + 'T12:00:00'), 'd MMM yyyy')} · {holiday.days} day{holiday.days !== 1 ? 's' : ''}
        </div>
      </div>
      <span className="badge badge-green">Approved</span>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}
