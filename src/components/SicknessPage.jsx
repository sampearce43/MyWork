import { useState } from 'react';
import { useApp } from '../store.jsx';
import { Stethoscope, Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

const SICKNESS_REASONS = [
  'Cold / Flu', 'Gastrointestinal illness', 'Migraine / Headache',
  'Back / Musculoskeletal pain', 'Mental health', 'Dental issue',
  'Medical appointment', 'Other',
];

export default function SicknessPage() {
  const { currentUser, sickness, submitSickness } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    startDate: '',
    endDate: '',
    returnDate: '',
    reason: '',
    symptoms: '',
    contactedManager: false,
    doctorVisit: false,
    doctorNotes: '',
  });

  const mySickness = sickness.filter(s => s.userId === currentUser.id);

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitSickness({ userId: currentUser.id, ...form });
    setForm({ startDate: '', endDate: '', returnDate: '', reason: '', symptoms: '', contactedManager: false, doctorVisit: false, doctorNotes: '' });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  }

  return (
    <div>
      <h1 className="page-title">Sickness Absence Form</h1>
      <p className="page-subtitle">Report and record sickness absences</p>

      {/* Form */}
      <div className="card" style={{ padding: 28, marginBottom: 28 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Stethoscope size={18} /> Report Absence
        </h2>

        {submitted && (
          <div style={{ background: 'var(--green-pale)', border: '1px solid var(--green-mid)', borderRadius: 8, padding: '12px 16px', marginBottom: 16, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <CheckCircle2 size={16} /> Sickness form submitted. Your manager has been notified.
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
            <div className="form-group">
              <label>First Day Absent *</label>
              <input type="date" required value={form.startDate} max={new Date().toISOString().slice(0, 10)} onChange={e => set('startDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Last Day Absent *</label>
              <input type="date" required value={form.endDate} min={form.startDate} max={new Date().toISOString().slice(0, 10)} onChange={e => set('endDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Return to Work Date *</label>
              <input type="date" required value={form.returnDate} min={form.endDate || form.startDate} onChange={e => set('returnDate', e.target.value)} />
            </div>
          </div>

          {/* Reason */}
          <div className="form-group">
            <label>Reason for Absence *</label>
            <select required value={form.reason} onChange={e => set('reason', e.target.value)}>
              <option value="">— Select reason —</option>
              {SICKNESS_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {/* Symptoms */}
          <div className="form-group">
            <label>Symptoms / Details *</label>
            <textarea required value={form.symptoms} onChange={e => set('symptoms', e.target.value)} placeholder="Please describe your symptoms or the nature of your absence..." />
          </div>

          {/* Checkboxes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 500 }}>
              <input type="checkbox" checked={form.contactedManager} onChange={e => set('contactedManager', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--green)' }} />
              I contacted my manager before / on the first day of absence
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 500 }}>
              <input type="checkbox" checked={form.doctorVisit} onChange={e => set('doctorVisit', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--green)' }} />
              I visited or will visit a doctor / medical professional
            </label>
          </div>

          {form.doctorVisit && (
            <div className="form-group">
              <label>Doctor's Notes / Fit Note</label>
              <textarea value={form.doctorNotes} onChange={e => set('doctorNotes', e.target.value)} placeholder="Any notes from your doctor, or if a fit note has been provided..." />
            </div>
          )}

          {/* Warning */}
          <div style={{ background: 'var(--amber-pale)', borderRadius: 8, padding: '12px 16px', display: 'flex', gap: 10, fontSize: 13 }}>
            <AlertTriangle size={16} color="var(--amber)" style={{ flexShrink: 0, marginTop: 1 }} />
            <span style={{ color: '#78350f' }}>If your absence is longer than 7 days you will need to provide a fit note from your doctor.</span>
          </div>

          <div>
            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Send size={15} /> Submit Form
            </button>
          </div>
        </form>
      </div>

      {/* History */}
      <div className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18, color: 'var(--accent)' }}>My Absence History</h2>
        {mySickness.length === 0 ? (
          <div className="empty-state"><Stethoscope size={32} /><p>No sickness records</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[...mySickness].reverse().map(s => (
              <div key={s.id} style={{ padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      {format(new Date(s.startDate + 'T12:00:00'), 'd MMM yyyy')}
                      {s.endDate !== s.startDate && ` — ${format(new Date(s.endDate + 'T12:00:00'), 'd MMM yyyy')}`}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
                      {s.reason} · Return: {format(new Date(s.returnDate + 'T12:00:00'), 'd MMM yyyy')}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.symptoms}</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      {s.contactedManager && <span className="badge badge-blue">Manager notified</span>}
                      {s.doctorVisit && <span className="badge badge-gray">Doctor visited</span>}
                    </div>
                  </div>
                  <span className={`badge ${s.status === 'acknowledged' ? 'badge-green' : 'badge-amber'}`}>
                    {s.status === 'acknowledged' ? 'Acknowledged' : 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
