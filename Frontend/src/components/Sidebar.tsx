import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSessionTimeout } from '../hooks/useSessionTimeout';
import toast from 'react-hot-toast';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  useSessionTimeout(() => {
    toast('Session expired. Please log in again.');
    logout();
    navigate('/');
  }, 30 * 60 * 1000);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  // Role-based navigation items
  const getNavItems = () => {
    const role = user?.role;
    if (role === 'SYSTEM_ADMIN') {
      return [
        { path: '/admin',                 label: 'ADMIN DASHBOARD' },
        { path: '/admin/users',           label: 'USER MANAGEMENT' },
        { path: '/admin/patients',        label: 'PATIENT MANAGEMENT' },
        { path: '/admin/lab-results',     label: 'LAB RESULTS' },
        { path: '/admin/appointments',    label: 'APPOINTMENTS' },
        { path: '/admin/notifications',   label: 'NOTIFICATIONS' },
        { path: '/admin/security',        label: 'SECURITY' },
        { path: '/admin/doctors',         label: 'DOCTOR MANAGEMENT' },
        { path: '/admin/backup',          label: 'BACKUP & RECOVERY' },
        { path: '/admin/search',          label: 'SEARCH & FILTER' },
        { path: '/admin/reports',         label: 'REPORTS & ANALYTICS' },
        { path: '/admin/audit',           label: 'AUDIT TRAIL' },
        { path: '/admin/config',          label: 'SYSTEM CONFIG' },
        { path: '/admin/change-password', label: 'CHANGE PASSWORD' },
      ];
    }
    if (role === 'LAB_TECHNICIAN') {
      return [
        { path: '/lab',         label: 'LAB DASHBOARD' },
        { path: '/lab/orders',  label: 'TEST ORDERS' },
        { path: '/lab/results', label: 'UPLOAD RESULTS' },
        { path: '/messages',    label: 'MESSAGES' },
      ];
    }
    if (role === 'HEALTHCARE_PROVIDER') {
      return [
        { path: '/provider',          label: 'DOCTOR DASHBOARD' },
        { path: '/provider/patients', label: 'MY PATIENTS' },
        { path: '/provider/orders',   label: 'ORDER TESTS' },
        { path: '/messages',          label: 'MESSAGES' },
      ];
    }
    // Default: PATIENT
    return [
      { path: '/dashboard',    label: 'DASHBOARD' },
      { path: '/results',      label: 'MY RESULTS' },
      { path: '/appointments', label: 'APPOINTMENTS' },
      { path: '/messages',     label: 'MESSAGES' },
      { path: '/profile',      label: 'PROFILE SETTINGS' },
    ];
  };

  const navItems = getNavItems();

  const sidebarBg = isDark
    ? 'rgba(15, 25, 38, 0.60)'
    : 'rgba(20, 35, 52, 0.55)';

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b" style={{ borderColor: 'rgba(200,223,240,0.2)' }}>
        <h1 className="text-2xl font-black text-white tracking-wide">LabLink</h1>
        <p className="text-xs mt-1" style={{ color: '#C8DFF0' }}>Medical Lab Portal</p>
      </div>

      <nav className="px-4 space-y-1 mt-4 flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(200,223,240,0.3) transparent' }}>
        {navItems.map(({ path, label }) => (
          <Link
            key={path}
            to={path}
            onClick={() => setMobileOpen(false)}
            className={`sidebar-link flex items-center gap-3 ${isActive(path) ? 'sidebar-link-active' : ''}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-4 space-y-3 flex-shrink-0" style={{ borderTop: '1px solid rgba(200,223,240,0.15)' }}>
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-4 py-2 rounded-lg text-sm font-semibold transition-all"
          style={{ background: 'rgba(200,223,240,0.15)', color: '#C8DFF0' }}
        >
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          <div className="w-10 h-5 rounded-full relative transition-all"
            style={{ background: isDark ? '#4A6B8A' : 'rgba(200,223,240,0.3)' }}>
            <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all"
              style={{ left: isDark ? '22px' : '2px' }} />
          </div>
        </button>

        <div className="text-sm px-2" style={{ color: '#C8DFF0' }}>
          <p className="font-bold text-white truncate">{user?.firstName} {user?.lastName}</p>
          <p className="opacity-75 text-xs mt-0.5 truncate">{user?.email}</p>
          <p className="text-xs mt-0.5 opacity-60">
            {user?.role === 'HEALTHCARE_PROVIDER' ? 'DOCTOR' :
             user?.role === 'SYSTEM_ADMIN' ? 'ADMIN' :
             user?.role === 'LAB_TECHNICIAN' ? 'LAB TECHNICIAN' :
             user?.role}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="w-full py-2 px-4 rounded-lg font-bold text-sm transition-all"
          style={{ background: 'rgba(200,223,240,0.2)', color: 'white' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.3)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(200,223,240,0.2)')}
        >
          LOGOUT
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col w-60 h-screen fixed left-0 top-0 z-30"
        style={{ background: sidebarBg, backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRight: '1px solid rgba(200,223,240,0.15)' }}>
        <SidebarContent />
      </div>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: '#2E4A5F' }}>
        <h1 className="text-xl font-black text-white">LabLink</h1>
        <button onClick={() => setMobileOpen(!mobileOpen)}
          className="text-white p-2 rounded-lg font-bold text-lg"
          style={{ background: 'rgba(255,255,255,0.15)' }}>
          {mobileOpen ? 'X' : '='}
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-30" style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile drawer */}
      <div className={`md:hidden fixed top-0 left-0 h-full z-40 flex flex-col transition-transform duration-300 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          width: 'min(280px, 85vw)',
          background: sidebarBg,
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderRight: '1px solid rgba(200,223,240,0.15)',
        }}>
        <SidebarContent />
      </div>
    </>
  );
}
