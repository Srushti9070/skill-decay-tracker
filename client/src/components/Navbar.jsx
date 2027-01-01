import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sprout,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { ReminderDrawer } from './ReminderDrawer.jsx';

export function Navbar() {
  const { user, reminders, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/auth?mode=login', { replace: true });
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to={user ? '/garden' : '/'} className="brand">
            <span className="brand-mark" aria-hidden="true">
              <Sprout size={19} />
            </span>
            <span className="brand-text">Skill Decay Tracker</span>
          </Link>

          {user && (
            <nav className="nav-links" aria-label="Main navigation">
              <NavLink
                to="/garden"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Sprout size={16} /> Skill Garden
              </NavLink>
              <NavLink
                to="/analytics"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <BarChart3 size={16} /> Forecast &amp; Calibration
              </NavLink>
              <NavLink
                to="/settings"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Settings size={16} /> Settings
              </NavLink>
            </nav>
          )}

          <div className="nav-actions">
            {user && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Open reminders (${reminders.length} unread)`}
                data-testid="reminders-bell"
              >
                <Bell size={18} />
                {reminders.length > 0 && (
                  <span className="badge-dot" aria-hidden="true">
                    {reminders.length}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              data-testid="theme-toggle"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm desktop-logout-btn"
                  onClick={handleLogout}
                  aria-label="Log out"
                >
                  <LogOut size={15} />
                  <span>Log out</span>
                </button>
                <button
                  type="button"
                  className="icon-btn mobile-menu-btn"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
              </>
            ) : (
              <>
                <Link to="/auth?mode=login" className="btn btn-ghost btn-sm">
                  Log in
                </Link>
                <Link to="/auth?mode=signup" className="btn btn-primary btn-sm">
                  Start tracking
                </Link>
              </>
            )}
          </div>
        </div>

        {user && mobileMenuOpen && (
          <nav className="mobile-drawer" aria-label="Mobile navigation">
            <NavLink
              to="/garden"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Sprout size={16} /> Skill Garden
            </NavLink>
            <NavLink
              to="/analytics"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <BarChart3 size={16} /> Forecast &amp; Calibration
            </NavLink>
            <NavLink
              to="/settings"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Settings size={16} /> Settings
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="nav-link"
              style={{ border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left' }}
            >
              <LogOut size={16} /> Log out
            </button>
          </nav>
        )}
      </header>

      <ReminderDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
