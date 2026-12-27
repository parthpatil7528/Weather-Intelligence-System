import { useState, useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  CloudSun,
  MapPin,
  ShieldAlert,
  Target,
  Sliders,
  MessageSquare,
  BarChart3,
  Bell,
  Sun,
  Moon,
  LogIn,
  LogOut,
  Download
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const navItems = [
  { to: '/', label: 'Dashboard', icon: CloudSun },
  { to: '/hyperlocal', label: 'Hyperlocal Compare', icon: MapPin },
  { to: '/risk-assistant', label: 'Risk Assistant', icon: ShieldAlert },
  { to: '/impact-predictor', label: 'Impact Predictor', icon: Target },
  { to: '/simulator', label: 'Decision Simulator', icon: Sliders },
  { to: '/chatbot', label: 'Weather Chatbot', icon: MessageSquare },
  { to: '/historical', label: 'Historical Analytics', icon: BarChart3 },
  { to: '/alerts', label: 'Smart Alerts', icon: Bell }
];

export default function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div style={{ padding: '0.25rem 0.5rem' }}>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
            WeatherIntel
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Reliability-Aware DSS
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {installPrompt && (
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleInstallClick}>
              <Download size={16} />
              <span>Install App</span>
            </button>
          )}

          {user ? (
            <button className="btn" style={{ width: '100%' }} onClick={signOut}>
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          ) : (
            <NavLink to="/auth" className="btn btn-primary" style={{ width: '100%', textDecoration: 'none' }}>
              <LogIn size={16} />
              <span>Sign In</span>
            </NavLink>
          )}
        </div>
      </aside>

      {/* Mobile Slide-Out Drawer & Backdrop */}
      <div
        className={`mobile-drawer-overlay ${isMobileMenuOpen ? 'open' : ''}`}
        onClick={() => setIsMobileMenuOpen(false)}
      />
      <div className={`mobile-drawer ${isMobileMenuOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
              WeatherIntel
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Reliability-Aware DSS
            </div>
          </div>
          <button
            className="btn"
            style={{ padding: '0.35rem 0.6rem', fontSize: '0.9rem' }}
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {installPrompt && (
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                handleInstallClick();
                setIsMobileMenuOpen(false);
              }}
            >
              <Download size={16} />
              <span>Install App</span>
            </button>
          )}

          {user ? (
            <button
              className="btn"
              style={{ width: '100%' }}
              onClick={() => {
                signOut();
                setIsMobileMenuOpen(false);
              }}
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          ) : (
            <NavLink
              to="/auth"
              className="btn btn-primary"
              style={{
                width: '100%',
                textDecoration: 'none',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.6rem 1.1rem',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.9rem'
              }}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </NavLink>
          )}
        </div>
      </div>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              className="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              ☰
            </button>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              Weather Intelligence &amp; Decision Support
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {installPrompt && (
              <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.82rem' }} onClick={handleInstallClick}>
                <Download size={14} /> Install
              </button>
            )}
            {user && (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {user.email}
              </span>
            )}
            <button
              className="btn"
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>

        <footer style={{
          padding: '1.25rem 1.5rem',
          textAlign: 'center',
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
          borderTop: '1px solid var(--border-subtle)',
          marginTop: 'auto',
          background: 'var(--bg-surface)'
        }}>
          &copy; 2026 Parth Patil &mdash; Weather Intelligence &amp; Reliability-Aware Decision Support System
        </footer>
      </div>
    </div>
  );
}

