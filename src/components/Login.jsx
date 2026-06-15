import { useState } from 'react';
import { useApp } from '../store.jsx';
import { Leaf, LogIn } from 'lucide-react';

export default function Login() {
  const { users, login } = useApp();
  const [selected, setSelected] = useState('');

  function handleLogin(e) {
    e.preventDefault();
    if (selected) login(Number(selected));
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #1b4332 0%, #2d6a4f 50%, #40916c 100%)' }}>
      <div style={{ width: '100%', maxWidth: 400, padding: '0 16px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, background: 'rgba(255,255,255,0.15)', borderRadius: '50%', marginBottom: 16, backdropFilter: 'blur(8px)' }}>
            <Leaf size={32} color="white" />
          </div>
          <h1 style={{ color: 'white', fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>Langridge Organic</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>HR Portal</p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6, color: 'var(--accent)' }}>Sign in</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>Select your name to continue</p>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Who are you?</label>
              <select value={selected} onChange={e => setSelected(e.target.value)} required>
                <option value="">— Select your name —</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} {u.role === 'manager' ? '(Manager)' : ''}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 }}>
              <LogIn size={16} /> Sign In
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 24 }}>
          Langridge Organic HR &copy; 2026
        </p>
      </div>
    </div>
  );
}
