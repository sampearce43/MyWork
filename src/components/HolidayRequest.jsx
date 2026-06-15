import { useState } from 'react';
import { useApp } from '../store.jsx';
import { Calendar, Send, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { format, differenceInBusinessDays, addDays } from 'date-fns';

export default function HolidayRequest() {
  const { currentUser, holidays, submitHoliday, getUserHolidayUsed } = useApp();
  const [form, setForm] = useState({ startDate: '', endDate: '', reason: '' });
  const [submitted, setSubmitted] = useState(false);

  const myHolidays = holidays.filter(h => h.userId === currentUser.id);
  const used = getUserHolidayUsed(currentUser.id);
  const remaining = currentUser.holidayAllowance - used;

  function calcBusinessDays() {
    if (!form.startDate || !form.endDate) return 0;
    const start = new Date(form.startDate + 'T12:00:00');
    const end = new Date(form.endDate + 'T12:00:00');
    if (end < start) return 0;
    return differenceInBusinessDays(addDays(end, 1), start);
  }

  const days = calcBusinessDays();

  function handleSubmit(e) {
    e.preventDefault();
    if (days <= 0 || days > remaining) return;
    submitHoliday({
      userId: currentUser.id,
      startDate: form.startDate,
      endDate: form.endDate,
      days,
      reason: form.reason,
    });
    setForm({ startDate: '', endDate: '', reason: '' });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  }

  function statusBadge(status) {
    if (status === 'approved') return <span className="badge badge-green"><CheckCircle2 size={11} style={{ marginRight: 4 }} />Approved</span>;
    if (status === 'rejected') return <span className="badge badge-red"><XCircle size={11} style={{ marginRight: 4 }} />Declined</span>;
    return <span className="badge badge-amber"><Clock size={11} style={{ marginRight: 4 }} />Pending</span>;
  }

  return (
    <div>
      <h1 className="page-title">Holiday Request</h1>
      <p className="page-subtitle">Request time off and view your holiday history</p>

      {/* Allowance bar */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontWeight: 600 }}>Holiday Allowance</span>
          <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{remaining} days remaining</span>
        </div>
        <div style={{ background: 'var(--border)', borderRadius: 8, height: 10, overflow: 'hidden' }}>
          <div style={{ background: 'var(--green)', height: '100%', width: `${Math.min((used / currentUser.holidayAllowance) * 100, 100)}%`, borderRadius: 8, transition: 'width 0.3s' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--text-muted)' }}>
          <span>{used} used</span>
          <span>{currentUser.holidayAllowance} total days</span>
        </div>
      </div>

      {/* Request form */}
      <div className="card" style={{ padding: 24, marginBottom: 28 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={18} /> New Request
        </h2>

        {submitted && (
          <div style={{ background: 'var(--green-pale)', border: '1px solid var(--green-mid)', borderRadius: 8, padding: '12px 16px', marginBottom: 16, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <CheckCircle2 size={16} /> Request submitted successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label>Start Date</label>
              <input type="date" value={form.startDate} min={new Date().toISOString().slice(0, 10)} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input type="date" value={form.endDate} min={form.startDate || new Date().toISOString().slice(0, 10)} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} required />
            </div>
          </div>

          {days > 0 && (
            <div style={{ background: days > remaining ? 'var(--red-pale)' : 'var(--green-pale)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: days > remaining ? '#991b1b' : 'var(--accent)', fontWeight: 600 }}>
              {days > remaining
                ? `⚠️ ${days} working days requested — you only have ${remaining} days remaining`
                : `✓ ${days} working day${days !== 1 ? 's' : ''} requested`}
            </div>
          )}

          <div className="form-group">
            <label>Reason (optional)</label>
            <textarea value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} placeholder="Holiday, family occasion, personal..." />
          </div>

          <button type="submit" className="btn-primary" disabled={days <= 0 || days > remaining} style={{ display: 'flex', alignItems: 'center', gap: 8, width: 'fit-content', opacity: days <= 0 || days > remaining ? 0.5 : 1 }}>
            <Send size={15} /> Submit Request
          </button>
        </form>
      </div>

      {/* My requests */}
      <div className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18, color: 'var(--accent)' }}>My Requests</h2>
        {myHolidays.length === 0 ? (
          <div className="empty-state"><Calendar size={32} /><p>No holiday requests yet</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[...myHolidays].reverse().map(h => (
              <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>
                    {format(new Date(h.startDate + 'T12:00:00'), 'd MMM yyyy')} — {format(new Date(h.endDate + 'T12:00:00'), 'd MMM yyyy')}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {h.days} day{h.days !== 1 ? 's' : ''} · Submitted {format(new Date(h.submittedAt + 'T12:00:00'), 'd MMM')}
                    {h.reason && ` · ${h.reason}`}
                  </div>
                </div>
                {statusBadge(h.status)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
