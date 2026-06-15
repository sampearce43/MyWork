import { useApp } from '../store.jsx';
import { useState } from 'react';
import { CheckCircle2, XCircle, Clock, Users, Stethoscope, Calendar, TrendingUp } from 'lucide-react';
import { format, differenceInMinutes } from 'date-fns';

export default function AdminView() {
  const { users, holidays, sickness, clockEntries, reviewHoliday, acknowledgeSickness, getUserHolidayUsed, currentUser, getUser } = useApp();
  const [tab, setTab] = useState('overview');

  const pendingHolidays = holidays.filter(h => h.status === 'pending');
  const pendingSickness = sickness.filter(s => s.status === 'pending');

  const tabs = [
    { id: 'overview', label: 'Overview', count: null },
    { id: 'holidays', label: 'Holiday Requests', count: pendingHolidays.length },
    { id: 'sickness', label: 'Sickness', count: pendingSickness.length },
    { id: 'timesheets', label: 'Timesheets', count: null },
  ];

  return (
    <div>
      <h1 className="page-title">Manager Dashboard</h1>
      <p className="page-subtitle">Review requests and monitor your team</p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '10px 18px', background: 'none', fontWeight: tab === t.id ? 700 : 400,
            color: tab === t.id ? 'var(--green)' : 'var(--text-muted)',
            borderBottom: tab === t.id ? '2px solid var(--green)' : '2px solid transparent',
            marginBottom: -1, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {t.label}
            {t.count > 0 && <span style={{ background: 'var(--red)', color: 'white', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>{t.count}</span>}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewTab users={users} holidays={holidays} sickness={sickness} clockEntries={clockEntries} getUserHolidayUsed={getUserHolidayUsed} />}
      {tab === 'holidays' && <HolidaysTab holidays={holidays} pendingHolidays={pendingHolidays} reviewHoliday={reviewHoliday} currentUser={currentUser} getUser={getUser} />}
      {tab === 'sickness' && <SicknessTab sickness={sickness} acknowledgeSickness={acknowledgeSickness} getUser={getUser} />}
      {tab === 'timesheets' && <TimesheetsTab users={users} clockEntries={clockEntries} />}
    </div>
  );
}

function OverviewTab({ users, holidays, sickness, clockEntries, getUserHolidayUsed }) {
  const today = new Date().toISOString().slice(0, 10);
  const clockedInToday = [...new Set(clockEntries.filter(e => e.date === today && !e.clockOut).map(e => e.userId))];
  const onHolidayToday = holidays.filter(h => h.status === 'approved' && h.startDate <= today && h.endDate >= today).map(h => h.userId);
  const sickToday = sickness.filter(s => s.startDate <= today && s.endDate >= today).map(s => s.userId);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
        <MiniStat icon={<Users size={18} color="var(--blue)" />} bg="var(--blue-pale)" label="Total Staff" value={users.length} />
        <MiniStat icon={<Clock size={18} color="var(--green)" />} bg="var(--green-pale)" label="Clocked In Today" value={clockedInToday.length} />
        <MiniStat icon={<Calendar size={18} color="var(--amber)" />} bg="var(--amber-pale)" label="On Holiday" value={onHolidayToday.length} />
        <MiniStat icon={<Stethoscope size={18} color="var(--red)" />} bg="var(--red-pale)" label="Off Sick" value={sickToday.length} />
      </div>

      <div className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>Team Status</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {users.map(u => {
            const isIn = clockedInToday.includes(u.id);
            const isHol = onHolidayToday.includes(u.id);
            const isSick = sickToday.includes(u.id);
            const used = getUserHolidayUsed(u.id);
            const remaining = u.holidayAllowance - used;

            let statusBadge;
            if (isHol) statusBadge = <span className="badge badge-blue">On Holiday</span>;
            else if (isSick) statusBadge = <span className="badge badge-red">Off Sick</span>;
            else if (isIn) statusBadge = <span className="badge badge-green">Clocked In</span>;
            else statusBadge = <span className="badge badge-gray">Not In</span>;

            return (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--green-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--accent)', fontSize: 13 }}>
                  {u.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.department} · {remaining} holiday days left</div>
                </div>
                {statusBadge}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MiniStat({ icon, bg, label, value }) {
  return (
    <div className="card" style={{ padding: 18 }}>
      <div style={{ background: bg, padding: 10, borderRadius: 10, display: 'inline-block', marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
    </div>
  );
}

function HolidaysTab({ holidays, pendingHolidays, reviewHoliday, currentUser, getUser }) {
  return (
    <div>
      {pendingHolidays.length > 0 && (
        <div className="card" style={{ padding: 20, marginBottom: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>Awaiting Approval ({pendingHolidays.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {pendingHolidays.map(h => {
              const user = getUser(h.userId);
              return (
                <div key={h.id} style={{ background: 'var(--amber-pale)', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 700 }}>{user?.name}</div>
                    <div style={{ fontSize: 13, color: '#78350f', marginTop: 2 }}>
                      {format(new Date(h.startDate + 'T12:00:00'), 'd MMM')} — {format(new Date(h.endDate + 'T12:00:00'), 'd MMM yyyy')} · {h.days} day{h.days !== 1 ? 's' : ''}
                    </div>
                    {h.reason && <div style={{ fontSize: 12, color: '#92400e', marginTop: 2 }}>{h.reason}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-primary" style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }} onClick={() => reviewHoliday(h.id, 'approved', currentUser.id)}>
                      <CheckCircle2 size={14} /> Approve
                    </button>
                    <button className="btn-danger" style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }} onClick={() => reviewHoliday(h.id, 'rejected', currentUser.id)}>
                      <XCircle size={14} /> Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>All Requests</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[...holidays].reverse().map(h => {
            const user = getUser(h.userId);
            return (
              <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <span style={{ fontWeight: 600 }}>{user?.name}</span>
                  <span style={{ color: 'var(--text-muted)', marginLeft: 10, fontSize: 13 }}>
                    {format(new Date(h.startDate + 'T12:00:00'), 'd MMM')} — {format(new Date(h.endDate + 'T12:00:00'), 'd MMM yyyy')} · {h.days}d
                  </span>
                </div>
                <span className={`badge ${h.status === 'approved' ? 'badge-green' : h.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>
                  {h.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SicknessTab({ sickness, acknowledgeSickness, getUser }) {
  const pending = sickness.filter(s => s.status === 'pending');

  return (
    <div>
      {pending.length > 0 && (
        <div className="card" style={{ padding: 20, marginBottom: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>New Sickness Reports ({pending.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {pending.map(s => {
              const user = getUser(s.userId);
              return (
                <div key={s.id} style={{ background: 'var(--red-pale)', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{user?.name}</div>
                    <div style={{ fontSize: 13, color: '#991b1b', marginTop: 2 }}>
                      {format(new Date(s.startDate + 'T12:00:00'), 'd MMM')} — {format(new Date(s.endDate + 'T12:00:00'), 'd MMM yyyy')}
                    </div>
                    <div style={{ fontSize: 13, marginTop: 4 }}><strong>Reason:</strong> {s.reason}</div>
                    <div style={{ fontSize: 12, color: '#7f1d1d', marginTop: 2 }}>{s.symptoms}</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      {s.contactedManager && <span className="badge badge-blue">Manager notified</span>}
                      {s.doctorVisit && <span className="badge badge-gray">Doctor visited</span>}
                    </div>
                  </div>
                  <button className="btn-primary" style={{ padding: '8px 14px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => acknowledgeSickness(s.id)}>
                    <CheckCircle2 size={14} /> Acknowledge
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>All Sickness Records</h2>
        {sickness.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No sickness records.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[...sickness].reverse().map(s => {
              const user = getUser(s.userId);
              return (
                <div key={s.id} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <span style={{ fontWeight: 600 }}>{user?.name}</span>
                      <span style={{ color: 'var(--text-muted)', marginLeft: 10, fontSize: 13 }}>
                        {format(new Date(s.startDate + 'T12:00:00'), 'd MMM')} — {format(new Date(s.endDate + 'T12:00:00'), 'd MMM yyyy')}
                      </span>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.reason} · {s.symptoms}</div>
                    </div>
                    <span className={`badge ${s.status === 'acknowledged' ? 'badge-green' : 'badge-amber'}`}>{s.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function TimesheetsTab({ users, clockEntries }) {
  const [selectedUser, setSelectedUser] = useState(users[0]?.id || null);

  const userEntries = clockEntries
    .filter(e => e.userId === selectedUser && e.clockOut)
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalMins = userEntries.reduce((sum, e) => sum + differenceInMinutes(new Date(e.clockOut), new Date(e.clockIn)), 0);

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {users.map(u => (
          <button key={u.id} onClick={() => setSelectedUser(u.id)} className={selectedUser === u.id ? 'btn-primary' : 'btn-secondary'} style={{ padding: '8px 16px', fontSize: 13 }}>
            {u.name}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--accent)' }}>
            {users.find(u => u.id === selectedUser)?.name}'s Timesheet
          </h2>
          <span className="badge badge-green">
            Total: {Math.floor(totalMins / 60)}h {totalMins % 60}m
          </span>
        </div>

        {userEntries.length === 0 ? (
          <div className="empty-state"><Clock size={32} /><p>No timesheet entries</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {userEntries.map(e => {
              const mins = differenceInMinutes(new Date(e.clockOut), new Date(e.clockIn));
              return (
                <div key={e.id} style={{ display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ flex: 1, color: 'var(--text-muted)', fontSize: 13 }}>{format(new Date(e.date + 'T12:00:00'), 'EEE, d MMM yyyy')}</span>
                  <span style={{ fontSize: 13, marginRight: 16, color: 'var(--text-muted)' }}>
                    {format(new Date(e.clockIn), 'HH:mm')} — {format(new Date(e.clockOut), 'HH:mm')}
                  </span>
                  <span className="badge badge-gray">{Math.floor(mins / 60)}h {mins % 60}m</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
