import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Patient pages
import PatientDashboard from './pages/PatientDashboard';
import MyResults from './pages/MyResults';
import ProfileSettings from './pages/ProfileSettings';
import Appointments from './pages/Appointments';
import Messages from './pages/Messages';

// Lab Technician pages
import LabDashboard from './pages/lab/LabDashboard';

// Doctor pages
import DoctorDashboard from './pages/provider/DoctorDashboard';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import AuditTrail from './pages/admin/AuditTrail';
import Reports from './pages/admin/Reports';
import SystemConfig from './pages/admin/SystemConfig';
import ChangePassword from './pages/admin/ChangePassword';
import PatientManagement from './pages/admin/PatientManagement';
import LabResultsManagement from './pages/admin/LabResultsManagement';
import AppointmentManagement from './pages/admin/AppointmentManagement';
import NotificationManagement from './pages/admin/NotificationManagement';
import SecurityControl from './pages/admin/SecurityControl';
import DoctorManagement from './pages/admin/DoctorManagement';
import BackupRecovery from './pages/admin/BackupRecovery';
import SearchFilter from './pages/admin/SearchFilter';

import OAuth2Callback from './pages/OAuth2Callback';

// ── Protected route — redirects to landing if not authenticated ──────────────
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

// ── Admin-only route ──────────────────────────────────────────────────────────
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (user?.role !== 'SYSTEM_ADMIN') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

// ── Smart redirect after login based on role ─────────────────────────────────
function RoleRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (user?.role === 'SYSTEM_ADMIN') return <Navigate to="/admin" replace />;
  if (user?.role === 'LAB_TECHNICIAN') return <Navigate to="/lab" replace />;
  if (user?.role === 'HEALTHCARE_PROVIDER') return <Navigate to="/provider" replace />;
  return <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/redirect" element={<RoleRedirect />} />
      {/* Google OAuth2 callback */}
      <Route path="/oauth2/callback" element={<OAuth2Callback />} />

      {/* Patient */}
      <Route path="/dashboard"    element={<PrivateRoute><PatientDashboard /></PrivateRoute>} />
      <Route path="/results"      element={<PrivateRoute><MyResults /></PrivateRoute>} />
      <Route path="/profile"      element={<PrivateRoute><ProfileSettings /></PrivateRoute>} />
      <Route path="/appointments" element={<PrivateRoute><Appointments /></PrivateRoute>} />
      <Route path="/messages"     element={<PrivateRoute><Messages /></PrivateRoute>} />

      {/* Lab Technician */}
      <Route path="/lab"          element={<PrivateRoute><LabDashboard /></PrivateRoute>} />
      <Route path="/lab/orders"   element={<PrivateRoute><LabDashboard /></PrivateRoute>} />
      <Route path="/lab/results"  element={<PrivateRoute><LabDashboard /></PrivateRoute>} />

      {/* Doctor */}
      <Route path="/provider"          element={<PrivateRoute><DoctorDashboard /></PrivateRoute>} />
      <Route path="/provider/patients" element={<PrivateRoute><DoctorDashboard /></PrivateRoute>} />
      <Route path="/provider/orders"   element={<PrivateRoute><DoctorDashboard /></PrivateRoute>} />

      {/* Admin */}
      <Route path="/admin"                  element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/users"            element={<AdminRoute><UserManagement /></AdminRoute>} />
      <Route path="/admin/audit"            element={<AdminRoute><AuditTrail /></AdminRoute>} />
      <Route path="/admin/reports"          element={<AdminRoute><Reports /></AdminRoute>} />
      <Route path="/admin/config"           element={<AdminRoute><SystemConfig /></AdminRoute>} />
      <Route path="/admin/change-password"  element={<AdminRoute><ChangePassword /></AdminRoute>} />
      <Route path="/admin/patients"         element={<AdminRoute><PatientManagement /></AdminRoute>} />
      <Route path="/admin/lab-results"      element={<AdminRoute><LabResultsManagement /></AdminRoute>} />
      <Route path="/admin/appointments"     element={<AdminRoute><AppointmentManagement /></AdminRoute>} />
      <Route path="/admin/notifications"    element={<AdminRoute><NotificationManagement /></AdminRoute>} />
      <Route path="/admin/security"         element={<AdminRoute><SecurityControl /></AdminRoute>} />
      <Route path="/admin/doctors"          element={<AdminRoute><DoctorManagement /></AdminRoute>} />
      <Route path="/admin/backup"           element={<AdminRoute><BackupRecovery /></AdminRoute>} />
      <Route path="/admin/search"           element={<AdminRoute><SearchFilter /></AdminRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                fontFamily: "'Times New Roman', Times, serif",
                fontSize: '15px',
                background: '#fff',
                color: '#2E4A5F',
                border: '1px solid #C8DFF0',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(46,74,95,0.15)',
              },
              success: { iconTheme: { primary: '#4A6B8A', secondary: '#fff' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
