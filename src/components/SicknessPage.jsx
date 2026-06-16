import { useState } from 'react';
import { useApp } from '../store.jsx';
import { Stethoscope, Send, CheckCircle2, AlertTriangle, Download } from 'lucide-react';
import { format } from 'date-fns';

function downloadSicknessPDF(s, userName) {
  const win = window.open('', '_blank');
  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Sickness Form - ${userName}</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 700px; margin: 40px auto; color: #111; font-size: 14px; }
        .header { border-bottom: 3px solid #2d6a4f; padding-bottom: 16px; margin-bottom: 28px; display: flex; justify-content: space-between; align-items: flex-end; }
        .logo { font-size: 20px; font-weight: 800; color: #1b4332; }
        .logo span { font-size: 13px; font-weight: 400; color: #6b7280; display: block; }
        h1 { font-size: 22px; color: #1b4332; margin: 0 0 24px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
        .field { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 14px; }
        .field label { font-size: 11px; color: #6b7280; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px; }
        .field p { margin: 0; font-weight: 600; font-size: 14px; }
        .full { grid-column: 1 / -1; }
        .badges { display: flex; gap: 8px; margin-top: 16px; }
        .badge { background: #d1fae5; color: #065f46; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .badge.amber { background: #fef3c7; color: #92400e; }
        .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af; display: flex; justify-content: space-between; }
        .status { background: ${s.status === 'acknowledged' ? '#d1fae5' : '#fef3c7'}; color: ${s.status === 'acknowledged' ? '#065f46' : '#92400e'}; padding: 8px 16px; border-radius: 8px; font-weight: 700; font-size: 13px; display: inline-block; margin-bottom: 20px; }
        @media print { body { margin: 20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Langridge Organic<span>HR Portal</span></div>
        <div style="font-size:12px;color:#6b7280;">Form ID: SICK-${s.id}<br/>Submitted: ${format(new Date(s.submittedAt + 'T12:00:00'), 'd MMMM yyyy')}</div>
      </div>
      <h1>Sickness Absence Form</h1>
      <div class="status">${s.status === 'acknowledged' ? '✓ Acknowledged by Manager' : '⏳ Pending Review'}</div>
      <div class="grid">
        <div class="field">
          <label>Employee Name</label>
          <p>${userName}</p>
        </div>
        <div class="field">
          <label>Reason for Absence</label>
          <p>${s.reason}</p>
        </div>
        <div class="field">
          <label>First Day Absent</label>
          <p>${format(new Date(s.startDate + 'T12:00:00'), 'd MMMM yyyy')}</p>
        </div>
        <div class="field">
          <label>Last Day Absent</label>
          <p>${format(new Date(s.endDate + 'T12:00:00'), 'd MMMM yyyy')}</p>
        </div>
        <div class="field">
          <label>Return to Work Date</label>
          <p>${format(new Date(s.returnDate + 'T12:00:00'), 'd MMMM yyyy')}</p>
        </div>
        <div class="field">
          <label>Doctor Visited</label>
          <p>${s.doctorVisit ? 'Yes' : 'No'}</p>
        </div>
        <div class="field full">
          <label>Symptoms / Details</label>
          <p style="font-weight:400">${s.symptoms}</p>
        </div>
        ${s.doctorNotes ? `<div class="field full"><label>Doctor's Notes</label><p style="font-weight:400">${s.doctorNotes}</p></div>` : ''}
      </div>
      <div class="badges">
        ${s.contactedManager ? '<span class="badge">Manager notified on first day</span>' : '<span class="badge amber">Manager not notified on first day</span>'}
        ${s.doctorVisit ? '<span class="badge">Doctor visited</span>' : ''}
      </div>
      <div style="margin-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:32px;">
        <div>
          <div style="border-bottom:1px solid #111;margin-bottom:6px;height:40px;"></div>
          <div style="font-size:12px;color:#6b7280;">Employee Signature &amp; Date</div>
        </div>
        <div>
          <div style="border-bottom:1px solid #111;margin-bottom:6px;height:40px;"></div>
          <div style="font-size:12px;color:#6b7280;">Manager Signature &amp; Date</div>
        </div>
      </div>
      <div class="footer">
        <span>Langridge Organic HR Portal &copy; ${new Date().getFullYear()}</span>
        <span>Printed: ${format(new Date(), 'd MMMM yyyy, HH:mm')}</span>
      </div>
      <script>window.onload = () => { window.print(); }</script>
    </body>
    </html>
  `);
  win.document.close();
}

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
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    <span className={`badge ${s.status === 'acknowledged' ? 'badge-green' : 'badge-amber'}`}>
                      {s.status === 'acknowledged' ? 'Acknowledged' : 'Pending'}
                    </span>
                    <button
                      onClick={() => downloadSicknessPDF(s, currentUser.name)}
                      style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--green)', background: 'none', padding: 0, fontWeight: 600 }}
                    >
                      <Download size={13} /> Download PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
