import { useState, useRef } from 'react';
import { useApp } from '../store.jsx';
import { Car, Camera, Send, Download, CheckCircle2, AlertTriangle, Trash2, MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';

function downloadIncidentPDF(incident, userName) {
  const photoCount = incident.photos?.length || 0;
  const win = window.open('', '_blank');
  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Vehicle Incident Report - ${userName}</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 750px; margin: 40px auto; color: #111; font-size: 13px; }
        .header { border-bottom: 3px solid #dc2626; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
        .logo { font-size: 20px; font-weight: 800; color: #1b4332; }
        .logo span { font-size: 12px; font-weight: 400; color: #6b7280; display: block; }
        .alert { background: #fee2e2; border: 1px solid #fecaca; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; color: #991b1b; font-weight: 700; font-size: 14px; }
        h1 { font-size: 20px; color: #991b1b; margin: 0 0 8px; }
        h2 { font-size: 14px; color: #1b4332; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; margin: 20px 0 12px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
        .grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 12px; }
        .field { border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 12px; }
        .field label { font-size: 10px; color: #6b7280; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 3px; }
        .field p { margin: 0; font-weight: 600; font-size: 13px; min-height: 18px; }
        .field.full { grid-column: 1 / -1; }
        .field p.normal { font-weight: 400; }
        .sig-row { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: 32px; }
        .sig { border-bottom: 1px solid #111; height: 48px; margin-bottom: 6px; }
        .sig-label { font-size: 11px; color: #6b7280; }
        .photo-note { background: #f3f4f6; border-radius: 6px; padding: 10px 14px; font-size: 12px; color: #6b7280; margin-top: 8px; }
        .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; display: flex; justify-content: space-between; }
        .img-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
        .img-grid img { width: 100%; height: 120px; object-fit: cover; border-radius: 6px; border: 1px solid #e5e7eb; }
        @media print { body { margin: 16px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Langridge Organic<span>Vehicle Incident Report</span></div>
        <div style="font-size:11px;color:#6b7280;text-align:right;">
          Report ID: INC-${incident.id}<br/>
          Submitted: ${format(new Date(incident.submittedAt), 'd MMMM yyyy, HH:mm')}
        </div>
      </div>
      <div class="alert">⚠️ Vehicle Incident Report — ${incident.injuryOccurred ? 'INJURY INVOLVED' : 'No injuries reported'}</div>

      <h2>Incident Details</h2>
      <div class="grid">
        <div class="field"><label>Driver</label><p>${userName}</p></div>
        <div class="field"><label>Date &amp; Time</label><p>${incident.date ? format(new Date(incident.date + 'T' + (incident.time || '00:00')), 'd MMM yyyy') : '—'} ${incident.time || ''}</p></div>
        <div class="field full"><label>Location</label><p>${incident.location || '—'}</p></div>
        <div class="field"><label>Langridge Vehicle Reg</label><p>${incident.ourVehicleReg || '—'}</p></div>
        <div class="field"><label>Speed at Time of Incident</label><p>${incident.speed ? incident.speed + ' mph' : '—'}</p></div>
        <div class="field full"><label>Description of What Happened</label><p class="normal" style="white-space:pre-wrap">${incident.description || '—'}</p></div>
        <div class="field full"><label>Damage to Our Vehicle</label><p class="normal">${incident.ourDamage || '—'}</p></div>
      </div>

      <h2>Other Party Details</h2>
      <div class="grid">
        <div class="field"><label>Name</label><p>${incident.otherName || '—'}</p></div>
        <div class="field"><label>Phone Number</label><p>${incident.otherPhone || '—'}</p></div>
        <div class="field"><label>Vehicle Registration</label><p>${incident.otherReg || '—'}</p></div>
        <div class="field"><label>Vehicle Make &amp; Model</label><p>${incident.otherVehicle || '—'}</p></div>
        <div class="field"><label>Insurance Company</label><p>${incident.otherInsurance || '—'}</p></div>
        <div class="field"><label>Policy Number</label><p>${incident.otherPolicyNo || '—'}</p></div>
        <div class="field full"><label>Damage to Other Vehicle</label><p class="normal">${incident.otherDamage || '—'}</p></div>
      </div>

      <h2>Witnesses</h2>
      <div class="grid">
        <div class="field"><label>Witness Name</label><p>${incident.witnessName || 'None recorded'}</p></div>
        <div class="field"><label>Witness Phone</label><p>${incident.witnessPhone || '—'}</p></div>
      </div>

      <h2>Police &amp; Emergency Services</h2>
      <div class="grid">
        <div class="field"><label>Police Attended?</label><p>${incident.policeAttended ? 'Yes' : 'No'}</p></div>
        <div class="field"><label>Crime / Incident Reference</label><p>${incident.policeRef || '—'}</p></div>
        <div class="field"><label>Ambulance Called?</label><p>${incident.ambulanceCalled ? 'Yes' : 'No'}</p></div>
        <div class="field"><label>Injuries Reported</label><p>${incident.injuryOccurred ? 'YES — ' + (incident.injuryDetails || 'See description') : 'None'}</p></div>
      </div>

      ${photoCount > 0 ? `
      <h2>Photos (${photoCount} attached)</h2>
      <div class="img-grid">${incident.photos.map(p => `<img src="${p.data}" />`).join('')}</div>
      ` : '<h2>Photos</h2><div class="photo-note">No photos were uploaded with this report.</div>'}

      <div class="sig-row">
        <div><div class="sig"></div><div class="sig-label">Driver Signature &amp; Date</div></div>
        <div><div class="sig"></div><div class="sig-label">Manager Signature &amp; Date</div></div>
      </div>
      <div class="footer">
        <span>Langridge Organic — Confidential Vehicle Incident Report</span>
        <span>Printed: ${format(new Date(), 'd MMMM yyyy, HH:mm')}</span>
      </div>
      <script>window.onload = () => { window.print(); }</script>
    </body>
    </html>
  `);
  win.document.close();
}

const BLANK_FORM = {
  date: new Date().toISOString().slice(0, 10),
  time: format(new Date(), 'HH:mm'),
  location: '', ourVehicleReg: '', speed: '', description: '', ourDamage: '',
  otherName: '', otherPhone: '', otherReg: '', otherVehicle: '', otherInsurance: '', otherPolicyNo: '', otherDamage: '',
  witnessName: '', witnessPhone: '',
  policeAttended: false, policeRef: '', ambulanceCalled: false,
  injuryOccurred: false, injuryDetails: '',
  photos: [],
};

export default function DriverIncidentPage() {
  const { currentUser } = useApp();
  const [incidents, setIncidents] = useState([]);
  const [form, setForm] = useState(BLANK_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [view, setView] = useState('form'); // 'form' | 'history'
  const photoRef = useRef();

  function set(field, val) { setForm(f => ({ ...f, [field]: val })); }

  function handlePhotos(e) {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => {
        setForm(f => ({ ...f, photos: [...f.photos, { name: file.name, data: ev.target.result }] }));
      };
      reader.readAsDataURL(file);
    });
  }

  function removePhoto(i) {
    setForm(f => ({ ...f, photos: f.photos.filter((_, idx) => idx !== i) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const incident = { ...form, id: Date.now(), submittedAt: new Date().toISOString(), userId: currentUser.id };
    setIncidents(prev => [incident, ...prev]);
    setForm(BLANK_FORM);
    setSubmitted(true);
    setView('history');
    setTimeout(() => setSubmitted(false), 4000);
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
        <div style={{ background: '#fee2e2', padding: 10, borderRadius: 10 }}>
          <Car size={22} color="#dc2626" />
        </div>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Vehicle Incident Report</h1>
      </div>
      <p className="page-subtitle">Record details of any vehicle bump or collision immediately at the scene</p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)' }}>
        {[['form', 'Report Incident'], ['history', `My Reports (${incidents.length})`]].map(([id, label]) => (
          <button key={id} onClick={() => setView(id)} style={{
            padding: '10px 18px', background: 'none', fontWeight: view === id ? 700 : 400,
            color: view === id ? 'var(--red)' : 'var(--text-muted)',
            borderBottom: view === id ? '2px solid var(--red)' : '2px solid transparent',
            marginBottom: -1, fontSize: 14,
          }}>{label}</button>
        ))}
      </div>

      {view === 'form' && (
        <div>
          {/* Warning banner */}
          <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 10, padding: '14px 18px', marginBottom: 24, display: 'flex', gap: 12 }}>
            <AlertTriangle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ fontSize: 13, color: '#7f1d1d' }}>
              <strong>Complete this immediately at the scene.</strong> Do not admit liability or apologise to the other party. Collect all details below and take photos of all vehicles and the scene.
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Section: Incident */}
            <Section title="Incident Details" color="#dc2626">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
                <div className="form-group"><label>Date *</label><input type="date" required value={form.date} onChange={e => set('date', e.target.value)} /></div>
                <div className="form-group"><label>Time *</label><input type="time" required value={form.time} onChange={e => set('time', e.target.value)} /></div>
                <div className="form-group"><label>Our Vehicle Reg *</label><input type="text" required placeholder="e.g. LO23 ABC" value={form.ourVehicleReg} onChange={e => set('ourVehicleReg', e.target.value)} /></div>
                <div className="form-group"><label>Speed (mph)</label><input type="number" min="0" max="100" placeholder="0" value={form.speed} onChange={e => set('speed', e.target.value)} /></div>
              </div>
              <div className="form-group"><label>Location / Address *</label><input type="text" required placeholder="Road name, town, postcode" value={form.location} onChange={e => set('location', e.target.value)} /></div>
              <div className="form-group"><label>Description of What Happened *</label><textarea required style={{ minHeight: 100 }} placeholder="Describe the incident in your own words — direction of travel, what happened, sequence of events..." value={form.description} onChange={e => set('description', e.target.value)} /></div>
              <div className="form-group"><label>Damage to Our Vehicle</label><textarea placeholder="Describe what was damaged on our vehicle..." value={form.ourDamage} onChange={e => set('ourDamage', e.target.value)} /></div>
            </Section>

            {/* Section: Other party */}
            <Section title="Other Party Details" color="#d97706">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                <div className="form-group"><label>Their Name</label><input type="text" placeholder="Full name" value={form.otherName} onChange={e => set('otherName', e.target.value)} /></div>
                <div className="form-group"><label>Their Phone</label><input type="tel" placeholder="Phone number" value={form.otherPhone} onChange={e => set('otherPhone', e.target.value)} /></div>
                <div className="form-group"><label>Their Vehicle Reg</label><input type="text" placeholder="e.g. AB12 XYZ" value={form.otherReg} onChange={e => set('otherReg', e.target.value)} /></div>
                <div className="form-group"><label>Make &amp; Model</label><input type="text" placeholder="e.g. Ford Focus" value={form.otherVehicle} onChange={e => set('otherVehicle', e.target.value)} /></div>
                <div className="form-group"><label>Insurance Company</label><input type="text" placeholder="e.g. Aviva" value={form.otherInsurance} onChange={e => set('otherInsurance', e.target.value)} /></div>
                <div className="form-group"><label>Policy Number</label><input type="text" placeholder="Their policy no." value={form.otherPolicyNo} onChange={e => set('otherPolicyNo', e.target.value)} /></div>
              </div>
              <div className="form-group"><label>Damage to Their Vehicle</label><textarea placeholder="Describe visible damage to the other vehicle..." value={form.otherDamage} onChange={e => set('otherDamage', e.target.value)} /></div>
            </Section>

            {/* Section: Witnesses */}
            <Section title="Witnesses" color="#2563eb">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group"><label>Witness Name</label><input type="text" placeholder="Full name" value={form.witnessName} onChange={e => set('witnessName', e.target.value)} /></div>
                <div className="form-group"><label>Witness Phone</label><input type="tel" placeholder="Phone number" value={form.witnessPhone} onChange={e => set('witnessPhone', e.target.value)} /></div>
              </div>
            </Section>

            {/* Section: Police & injuries */}
            <Section title="Police &amp; Injuries" color="#7c3aed">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 500 }}>
                  <input type="checkbox" checked={form.policeAttended} onChange={e => set('policeAttended', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--green)' }} />
                  Police attended the scene
                </label>
                {form.policeAttended && (
                  <div className="form-group" style={{ marginLeft: 26 }}>
                    <label>Police Incident / Crime Reference</label>
                    <input type="text" placeholder="Reference number given by police" value={form.policeRef} onChange={e => set('policeRef', e.target.value)} />
                  </div>
                )}
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 500 }}>
                  <input type="checkbox" checked={form.ambulanceCalled} onChange={e => set('ambulanceCalled', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--green)' }} />
                  Ambulance was called
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 500 }}>
                  <input type="checkbox" checked={form.injuryOccurred} onChange={e => set('injuryOccurred', e.target.checked)} style={{ width: 16, height: 16, accentColor: '#dc2626' }} />
                  <span style={{ color: form.injuryOccurred ? '#dc2626' : 'inherit', fontWeight: form.injuryOccurred ? 700 : 500 }}>Injuries occurred</span>
                </label>
                {form.injuryOccurred && (
                  <div className="form-group" style={{ marginLeft: 26 }}>
                    <label>Injury Details *</label>
                    <textarea required placeholder="Describe any injuries to any party..." value={form.injuryDetails} onChange={e => set('injuryDetails', e.target.value)} />
                  </div>
                )}
              </div>
            </Section>

            {/* Section: Photos */}
            <Section title="Photos" color="#059669">
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                Take photos of: both vehicles, all damage, the scene, road markings, and any signage. More photos is always better.
              </p>
              <input ref={photoRef} type="file" accept="image/*" multiple capture="environment" onChange={handlePhotos} style={{ display: 'none' }} />
              <button type="button" onClick={() => photoRef.current.click()} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Camera size={16} /> Add Photos
              </button>
              {form.photos.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 8 }}>
                  {form.photos.map((p, i) => (
                    <div key={i} style={{ position: 'relative' }}>
                      <img src={p.data} alt="" style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }} />
                      <button type="button" onClick={() => removePhoto(i)} style={{ position: 'absolute', top: 4, right: 4, background: '#dc2626', color: 'white', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {form.photos.length === 0 && (
                <div style={{ background: 'var(--bg)', border: '2px dashed var(--border)', borderRadius: 8, padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  No photos added yet — tap "Add Photos" to use your camera
                </div>
              )}
            </Section>

            <button type="submit" className="btn-danger" style={{ display: 'flex', alignItems: 'center', gap: 8, width: 'fit-content', fontSize: 15, padding: '12px 28px' }}>
              <Send size={15} /> Submit Incident Report
            </button>
          </form>
        </div>
      )}

      {view === 'history' && (
        <div>
          {submitted && (
            <div style={{ background: 'var(--green-pale)', border: '1px solid var(--green-mid)', borderRadius: 8, padding: '12px 16px', marginBottom: 20, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <CheckCircle2 size={16} /> Incident report submitted. Your manager has been notified.
            </div>
          )}
          {incidents.length === 0 ? (
            <div className="empty-state"><Car size={32} /><p>No incident reports yet</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {incidents.map(inc => (
                <div key={inc.id} className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                        {inc.ourVehicleReg} — {inc.date ? format(new Date(inc.date + 'T12:00:00'), 'd MMM yyyy') : '—'} {inc.time && `at ${inc.time}`}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={12} /> {inc.location || 'Location not recorded'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                      {inc.injuryOccurred && <span className="badge badge-red">Injury</span>}
                      {inc.policeAttended && <span className="badge badge-blue">Police</span>}
                      <span className="badge badge-gray">{inc.photos?.length || 0} photo{inc.photos?.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.5 }}>{inc.description}</p>
                  {inc.otherReg && (
                    <div style={{ fontSize: 12, background: 'var(--bg)', borderRadius: 6, padding: '8px 12px', marginBottom: 12 }}>
                      Other vehicle: <strong>{inc.otherReg}</strong>{inc.otherVehicle && ` · ${inc.otherVehicle}`}{inc.otherName && ` · ${inc.otherName}`}
                    </div>
                  )}
                  <button onClick={() => downloadIncidentPDF(inc, currentUser.name)} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#dc2626', background: 'none', padding: 0, fontWeight: 700 }}>
                    <Download size={14} /> Download Incident Report PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, color, children }) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <h2 style={{ fontSize: 14, fontWeight: 700, color, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 10, borderBottom: `2px solid ${color}20` }}>
        {title}
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {children}
      </div>
    </div>
  );
}
