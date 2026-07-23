import { useState } from 'react';
import { useApp } from '../store.jsx';
import { Clock, Calendar, Leaf, LogOut, LayoutDashboard, Stethoscope, CalendarDays, Menu, X, Users, ChevronRight, FlameKindling, Car } from 'lucide-react';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'clock', label: 'Clock In/Out', icon: Clock },
  { id: 'holiday-request', label: 'Holiday Request', icon: Calendar },
  { id: 'holiday-calendar', label: 'Holiday Calendar', icon: CalendarDays },
  { id: 'sickness', label: 'Sickness Form', icon: Stethoscope },
  { id: 'driver-incident', label: 'Incident Report', icon: Car },
];

const MANAGER_NAV = [
  { id: 'admin', label: 'Manager View', icon: Users },
  { id: 'fire', label: 'Fire Roll Call', icon: FlameKindling },
];

export default function Layout({ page, setPage, children }) {
  const { currentUser, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const allNav = currentUser?.role === 'manager' ? [...NAV, ...MANAGER_NAV] : NAV;

  function navItem(item) {
    const Icon = item.icon;
    const active = page === item.id;
    return (
      <button
        key={item.id}
        onClick={() => { setPage(item.id); setMobileOpen(false); }}
        style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px',
          borderRadius: 8, width: '100%', textAlign: 'left', fontWeight: active ? 600 : 400,
          background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
          color: active ? 'white' : 'rgba(255,255,255,0.7)',
          fontSize: 14,
        }}
      >
        <Icon size={17} />
        {item.label}
        {active && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
      </button>
    );
  }

  const sidebar = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: 8 }}>
            <Leaf size={20} color="white" />
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: 800, fontSize: 15, lineHeight: 1.2 }}>Langridge</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>Organic HR</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {allNav.map(navItem)}
      </nav>

      {/* User */}
      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'rgba(255,255,255,0.08)', borderRadius: 8, marginBottom: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 13 }}>
            {currentUser?.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: 600, fontSize: 13 }}>{currentUser?.name}</div>
            <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 11 }}>{currentUser?.department}</div>
          </div>
        </div>
        <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 8, width: '100%', color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop sidebar */}
      <aside style={{ width: 240, background: 'linear-gradient(180deg, #1b4332 0%, #2d6a4f 100%)', flexShrink: 0, display: 'none', position: 'sticky', top: 0, height: '100vh' }} className="desktop-sidebar">
        {sidebar}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} onClick={() => setMobileOpen(false)} />
          <aside style={{ position: 'relative', width: 260, background: 'linear-gradient(180deg, #1b4332 0%, #2d6a4f 100%)', zIndex: 51 }}>
            <button onClick={() => setMobileOpen(false)} style={{ position: 'absolute', top: 16, right: 16, color: 'white', background: 'rgba(255,255,255,0.1)', borderRadius: 8, padding: 6 }}>
              <X size={16} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Mobile header */}
        <header style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 40 }} className="mobile-header">
          <button onClick={() => setMobileOpen(true)} style={{ background: 'none', padding: 6 }}>
            <Menu size={22} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Leaf size={18} color="var(--green)" />
            <span style={{ fontWeight: 700, color: 'var(--accent)' }}>Langridge Organic HR</span>
          </div>
        </header>

        <main style={{ flex: 1, padding: '28px 24px', maxWidth: 900, width: '100%', margin: '0 auto' }}>
          {children}
        </main>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .desktop-sidebar { display: block !important; }
          .mobile-header { display: none !important; }
        }
      `}</style>
    </div>
  );
}
