import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CloudSun, MapPin, ShieldAlert, Target, Sliders, MessageSquare, BarChart3, Bell,
  Sun, Moon, LogIn, LogOut, Download, X, ChevronLeft, ChevronRight, Grid
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import ThreeBackground from '../ThreeBackground.jsx';

const navItems = [
  { to: '/', label: 'Dashboard', icon: CloudSun },
  { to: '/hyperlocal', label: 'Hyperlocal', icon: MapPin },
  { to: '/risk-assistant', label: 'Risk Assistant', icon: ShieldAlert },
  { to: '/impact-predictor', label: 'Impact Predictor', icon: Target },
  { to: '/simulator', label: 'Decision Simulator', icon: Sliders },
  { to: '/chatbot', label: 'Weather Chatbot', icon: MessageSquare },
  { to: '/historical', label: 'Historical Analytics', icon: BarChart3 },
  { to: '/alerts', label: 'Smart Alerts', icon: Bell }
];

const mobilePrimaryNav = [
  { to: '/', label: 'Dashboard', icon: CloudSun },
  { to: '/hyperlocal', label: 'Hyperlocal', icon: MapPin },
  { to: '/risk-assistant', label: 'Risk', icon: ShieldAlert },
  { to: '/chatbot', label: 'Chatbot', icon: MessageSquare }
];

export default function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstallPrompt(null);
  };

  const handleThemeToggle = () => {
    toggleTheme();
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
  };

  return (
    <>
      <ThreeBackground />
      <div className="app-shell bg-transparent relative z-10">
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.25rem 0.5rem' }}>
          {!isSidebarCollapsed && (
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--accent-primary)' }}>WeatherIntel</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Reliability DSS</div>
            </div>
          )}
          <button className="btn" style={{ padding: '0.35rem' }} onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>
            {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1, marginTop: '0.5rem' }}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title={isSidebarCollapsed ? label : undefined} style={isSidebarCollapsed ? { justifyContent: 'center', padding: '0.75rem' } : undefined}>
              <Icon size={20} style={{ flexShrink: 0 }} />
              {!isSidebarCollapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>
        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {installPrompt && (
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: isSidebarCollapsed ? 'center' : 'flex-start' }} onClick={handleInstallClick}>
              <Download size={16} style={{ flexShrink: 0 }} />
              {!isSidebarCollapsed && <span>Install</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile "More" Drawer / Sheet */}
      <div className={`mobile-more-sheet ${isMoreSheetOpen ? 'open' : ''}`} onClick={() => setIsMoreSheetOpen(false)}>
        <div className="mobile-more-content" onClick={(e) => e.stopPropagation()}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '-0.5rem' }}>
            <div style={{ width: '40px', height: '4px', borderRadius: '9999px', background: 'rgba(255, 255, 255, 0.25)' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--accent-primary)' }}>Spatial AI Command</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Advanced 2026 Weather Modules</div>
            </div>
            <button className="btn" style={{ padding: '0.4rem 0.6rem', borderRadius: '10px' }} onClick={() => setIsMoreSheetOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.85rem', marginTop: '0.5rem' }}>
            <NavLink to="/impact-predictor" className="glass-card-3d" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', textDecoration: 'none', padding: '1rem', borderRadius: '16px' }} onClick={() => setIsMoreSheetOpen(false)}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                <Target size={20} />
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#F8FAFC' }}>Impact Predictor</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Geospatial risk tracking</div>
            </NavLink>
            <NavLink to="/simulator" className="glass-card-3d" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', textDecoration: 'none', padding: '1rem', borderRadius: '16px' }} onClick={() => setIsMoreSheetOpen(false)}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(129, 140, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-secondary)' }}>
                <Sliders size={20} />
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#F8FAFC' }}>Simulator</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Optimal window ranking</div>
            </NavLink>
            <NavLink to="/historical" className="glass-card-3d" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', textDecoration: 'none', padding: '1rem', borderRadius: '16px' }} onClick={() => setIsMoreSheetOpen(false)}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
                <BarChart3 size={20} />
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#F8FAFC' }}>Historical</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Multi-year analytics telemetry</div>
            </NavLink>
            <NavLink to="/alerts" className="glass-card-3d" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', textDecoration: 'none', padding: '1rem', borderRadius: '16px' }} onClick={() => setIsMoreSheetOpen(false)}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--warning)' }}>
                <Bell size={20} />
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#F8FAFC' }}>Smart Alerts</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Custom threshold triggers</div>
            </NavLink>
          </div>
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {installPrompt && (
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { handleInstallClick(); setIsMoreSheetOpen(false); }}>
                <Download size={16} /><span>Install App</span>
              </button>
            )}
            {user ? (
              <button className="btn" style={{ width: '100%', justifyContent: 'center', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.08)' }} onClick={() => { signOut(); setIsMoreSheetOpen(false); }}>
                <LogOut size={16} /><span>Sign Out</span>
              </button>
            ) : (
              <NavLink to="/auth" className="btn btn-primary" style={{ width: '100%', textDecoration: 'none', textAlign: 'center', justifyContent: 'center' }} onClick={() => setIsMoreSheetOpen(false)}>
                <LogIn size={16} /><span>Sign In / Register</span>
              </NavLink>
            )}
          </div>
        </div>
      </div>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
              WeatherIntel <span style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.85rem' }}>Command Center</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {installPrompt && (
              <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.82rem' }} onClick={handleInstallClick}>
                <Download size={14} /> Install
              </button>
            )}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: window.innerWidth < 768 ? 'none' : 'inline' }}>
                  {user.email}
                </span>
                <button
                  className="luminous-pill"
                  onClick={signOut}
                  title="Sign Out"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '9999px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
                    cursor: 'pointer'
                  }}
                >
                  <LogOut size={14} style={{ color: 'var(--danger)' }} />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <NavLink
                to="/auth"
                className="luminous-pill"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.4rem 0.95rem',
                  borderRadius: '9999px',
                  background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(129, 140, 248, 0.22))',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  color: 'var(--accent-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  boxShadow: '0 4px 18px rgba(56, 189, 248, 0.3)',
                }}
              >
                <LogIn size={14} />
                <span>Sign In</span>
              </NavLink>
            )}
            <button
              className="btn"
              onClick={handleThemeToggle}
              aria-label="Toggle light or dark theme"
              title="Toggle theme"
              style={{ padding: '0.5rem', borderRadius: '10px', background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>

        <footer style={{
          padding: '1.5rem',
          textAlign: 'center',
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
          borderTop: '1px solid var(--border-subtle)',
          marginTop: 'auto',
          background: 'var(--bg-surface)'
        }}>
          &copy; 2026 Parth Patil &mdash; Weather Intelligence &amp; Decision Support System
        </footer>
      </div>

      {/* Mobile Fixed Frosted-Glass Bottom Navigation Dock (< md) */}
      <nav className="mobile-bottom-dock" aria-label="Mobile Navigation Dock">
        {mobilePrimaryNav.map(({ to, label, icon: Icon }) => {
          const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={`mobile-dock-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          );
        })}
        <button
          className={`mobile-dock-item ${isMoreSheetOpen ? 'active' : ''}`}
          onClick={() => setIsMoreSheetOpen(true)}
          aria-label="Open more navigation sheet"
        >
          <Grid size={20} />
          <span>More</span>
        </button>
      </nav>
      </div>
    </>
  );
}

