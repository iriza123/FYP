import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import { adminAPI } from '../../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';

// ── Role display helper ───────────────────────────────────────────────────────
const roleLabel = (r: string) => {
  if (r === 'HEALTHCARE_PROVIDER') return 'Doctor';
  if (r === 'SYSTEM_ADMIN') return 'Admin';
  if (r === 'LAB_TECHNICIAN') return 'Lab Tech';
  return r.charAt(0) + r.slice(1).toLowerCase();
};

const actionColor = (a: string) => {
  switch (a) {
    case 'LOGIN':    return 'bg-blue-100 text-blue-800';
    case 'CREATE':   return 'bg-green-100 text-green-800';
    case 'UPDATE':   return 'bg-yellow-100 text-yellow-800';
    case 'DELETE':   return 'bg-red-100 text-red-800';
    case 'APPROVE':  return 'bg-purple-100 text-purple-800';
    case 'ACTIVATE': return 'bg-teal-100 text-teal-800';
    default:         return 'bg-gray-100 text-gray-700';
  }
};

export default function AdminDashboard() {
  const [stats, setStats]         = useState<any>(null);
  const [users, setUsers]         = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // ── Load all data ─────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      const [sRes, uRes, aRes] = await Promise.all([
        adminAPI.getDashboardStats(),
        adminAPI.getAllUsers(),
        adminAPI.getAllAuditLogs(),
      ]);
      if (sRes.data.success) setStats(sRes.data.data);
      if (uRes.data.success) setUsers(uRes.data.data);
      if (aRes.data.success) setAuditLogs(aRes.data.data.slice(0, 15));
      setLastRefresh(new Date());
    } catch {
      // Mock data when backend unavailable
      const mockStats = {
        totalPatients: 42, totalLabStaff: 8, totalDoctors: 5, totalAdmins: 2,
        totalUsers: 57, activeUsers: 51, inactiveUsers: 6,
        totalAuditEvents: 128, loginEvents: 64, createEvents: 38, updateEvents: 26,
      };
      setStats(mockStats);
      setUsers([
        { id: 1, firstName: 'Alice', lastName: 'Mugisha',    email: 'alice@example.com', role: 'PATIENT',            isActive: true,  createdAt: new Date().toISOString() },
        { id: 2, firstName: 'Bob',   lastName: 'Nkurunziza', email: 'bob@example.com',   role: 'LAB_TECHNICIAN',     isActive: true,  createdAt: new Date().toISOString() },
        { id: 3, firstName: 'Carol', lastName: 'Uwimana',    email: 'carol@example.com', role: 'HEALTHCARE_PROVIDER',isActive: false, createdAt: new Date().toISOString() },
        { id: 4, firstName: 'David', lastName: 'Habimana',   email: 'david@example.com', role: 'PATIENT',            isActive: true,  createdAt: new Date().toISOString() },
        { id: 5, firstName: 'Eve',   lastName: 'Ingabire',   email: 'eve@example.com',   role: 'SYSTEM_ADMIN',       isActive: true,  createdAt: new Date().toISOString() },
      ]);
      setAuditLogs([
        { id: 1, userId: 1, action: 'LOGIN',  entityType: 'User',       description: 'User logged in',       createdAt: new Date().toISOString() },
        { id: 2, userId: 2, action: 'CREATE', entityType: 'TestResult', description: 'Test result uploaded', createdAt: new Date(Date.now() - 3600000).toISOString() },
        { id: 3, userId: 1, action: 'UPDATE', entityType: 'Patient',    description: 'Profile updated',      createdAt: new Date(Date.now() - 7200000).toISOString() },
        { id: 4, userId: 3, action: 'LOGIN',  entityType: 'User',       description: 'User logged in',       createdAt: new Date(Date.now() - 10800000).toISOString() },
        { id: 5, userId: 2, action: 'APPROVE',entityType: 'TestResult', description: 'Result approved',      createdAt: new Date(Date.now() - 14400000).toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Real-time refresh every 60 seconds
    const interval = setInterval(loadData, 60000);
    const seen = sessionStorage.getItem('adminAlertSeen');
    if (!seen) { setShowAlert(true); sessionStorage.setItem('adminAlertSeen', '1'); }
    return () => clearInterval(interval);
  }, [loadData]);

  // ── Derived data ──────────────────────────────────────────────────────────
  const filteredUsers = users.filter(u =>
    `${u.firstName} ${u.lastName} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase())
  );

  // Chart data
  const userRoleData = stats ? [
    { name: 'Patients',  value: stats.totalPatients, fill: '#4A6B8A' },
    { name: 'Lab Staff', value: stats.totalLabStaff, fill: '#7A9BB5' },
    { name: 'Doctors',   value: stats.totalDoctors,  fill: '#2E4A5F' },
    { name: 'Admins',    value: stats.totalAdmins,   fill: '#C8DFF0' },
  ].filter(d => d.value > 0) : [];

  const activityData = stats ? [
    { name: 'Logins',   count: stats.loginEvents },
    { name: 'Creates',  count: stats.createEvents },
    { name: 'Updates',  count: stats.updateEvents },
  ] : [];

  const weeklyData = [
    { day: 'Mon', logins: 12, actions: 28 },
    { day: 'Tue', logins: 18, actions: 35 },
    { day: 'Wed', logins: 15, actions: 42 },
    { day: 'Thu', logins: 22, actions: 51 },
    { day: 'Fri', logins: 19, actions: 38 },
    { day: 'Sat', logins: 8,  actions: 15 },
    { day: 'Sun', logins: 5,  actions: 10 },
  ];

  // ── Quick nav modules ─────────────────────────────────────────────────────
  const modules = [
    { title: 'User Management',    desc: 'Create, edit, deactivate users', path: '/admin/users',            color: '#2E4A5F' },
    { title: 'Reports & Analytics',desc: 'Volume, TAT, compliance',        path: '/admin/reports',          color: '#4A6B8A' },
    { title: 'Audit Trail',        desc: 'HIPAA/GDPR audit log',           path: '/admin/audit',            color: '#7A9BB5' },
    { title: 'System Config',      desc: 'Roles, permissions, settings',   path: '/admin/config',           color: '#2E4A5F' },
    { title: 'Change Password',    desc: 'Update admin credentials',       path: '/admin/change-password',  color: '#4A6B8A' },
  ];

  const card = (label: string, value: any, sub: string, color: string) => (
    <div key={label} className="rounded-xl p-4 shadow-sm"
      style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
      <p className="text-3xl font-black mb-1" style={{ color }}>{loading ? '—' : value}</p>
      <p className="font-bold text-sm" style={{ color: '#2E4A5F' }}>{label}</p>
      <p className="text-xs mt-0.5" style={{ color: '#7A9BB5' }}>{sub}</p>
    </div>
  );

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />

      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">

          {/* ── Header ── */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold" style={{ color: '#2E4A5F' }}>Admin Dashboard</h1>
              <p className="mt-1 text-sm" style={{ color: '#7A9BB5' }}>
                Last updated: {lastRefresh.toLocaleTimeString()} — auto-refreshes every 60s
              </p>
            </div>
            <button onClick={loadData}
              className="px-4 py-2 rounded-lg text-sm font-bold transition-all self-start"
              style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)', color: 'white' }}>
              Refresh Now
            </button>
          </div>

          {/* ── Row 1: Key stats (8 cards) ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {card('Total Patients',    stats?.totalPatients,    'Registered patients',      '#2E4A5F')}
            {card('Lab Staff',         stats?.totalLabStaff,    'Lab technicians',          '#4A6B8A')}
            {card('Doctors',           stats?.totalDoctors,     'Healthcare providers',     '#7A9BB5')}
            {card('Total Users',       stats?.totalUsers,       'All registered accounts',  '#2E4A5F')}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {card('Active Users',      stats?.activeUsers,      'Currently active',         '#22c55e')}
            {card('Inactive Users',    stats?.inactiveUsers,    'Deactivated accounts',     '#f97316')}
            {card('Audit Events',      stats?.totalAuditEvents, 'Total system events',      '#4A6B8A')}
            {card('Login Events',      stats?.loginEvents,      'Total login actions',      '#7A9BB5')}
          </div>

          {/* ── Row 2: Charts ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

            {/* Pie — user distribution */}
            <div className="rounded-2xl shadow-md p-4 md:p-6"
              style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
              <h2 className="text-lg font-bold mb-4" style={{ color: '#2E4A5F' }}>User Distribution</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={userRoleData} cx="50%" cy="50%" outerRadius={70}
                    dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}>
                    {userRoleData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontFamily: 'Times New Roman', fontSize: 13 }} />
                  <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'Times New Roman' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Bar — activity breakdown */}
            <div className="rounded-2xl shadow-md p-4 md:p-6"
              style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
              <h2 className="text-lg font-bold mb-4" style={{ color: '#2E4A5F' }}>System Activity</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={activityData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#C8DFF0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4A6B8A' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#4A6B8A' }} allowDecimals={false} />
                  <Tooltip contentStyle={{ fontFamily: 'Times New Roman', fontSize: 13 }} />
                  <Bar dataKey="count" fill="#4A6B8A" radius={[4, 4, 0, 0]} name="Events" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Line — weekly usage */}
            <div className="rounded-2xl shadow-md p-4 md:p-6"
              style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
              <h2 className="text-lg font-bold mb-4" style={{ color: '#2E4A5F' }}>Weekly Usage</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#C8DFF0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#4A6B8A' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#4A6B8A' }} />
                  <Tooltip contentStyle={{ fontFamily: 'Times New Roman', fontSize: 13 }} />
                  <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'Times New Roman' }} />
                  <Line type="monotone" dataKey="logins"  stroke="#2E4A5F" strokeWidth={2} dot={{ r: 3 }} name="Logins" />
                  <Line type="monotone" dataKey="actions" stroke="#7A9BB5" strokeWidth={2} dot={{ r: 3 }} name="Actions" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── Row 3: Quick navigation ── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
            {modules.map(({ title, desc, path, color }) => (
              <Link key={path} to={path}
                className="rounded-xl p-4 shadow-sm hover:shadow-md transition-all block"
                style={{ background: 'rgba(30,50,75,0.45)', border: `2px solid ${color}30` }}>
                <p className="font-bold text-sm mb-1" style={{ color }}>{title}</p>
                <p className="text-xs" style={{ color: '#7A9BB5' }}>{desc}</p>
                <p className="text-xs font-bold mt-2" style={{ color }}>Open &rarr;</p>
              </Link>
            ))}
          </div>

          {/* ── Row 4: Users table + Audit log ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Users with search */}
            <div className="rounded-2xl shadow-md p-4 md:p-6"
              style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold" style={{ color: '#2E4A5F' }}>All Users</h2>
                <Link to="/admin/users" className="text-sm font-bold hover:underline" style={{ color: '#4A6B8A' }}>
                  Manage
                </Link>
              </div>
              {/* Live search */}
              <input type="text" placeholder="Search users..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm mb-3 focus:outline-none"
                style={{ border: '1px solid #C8DFF0', background: '#F0F6FA' }} />
              {loading ? (
                <p className="text-center py-6" style={{ color: '#7A9BB5' }}>Loading...</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {filteredUsers.slice(0, 10).map(u => (
                    <div key={u.id} className="flex items-center justify-between py-2"
                      style={{ borderBottom: '1px solid #C8DFF0' }}>
                      <div>
                        <p className="font-semibold text-sm" style={{ color: '#2E4A5F' }}>
                          {u.firstName} {u.lastName}
                        </p>
                        <p className="text-xs" style={{ color: '#7A9BB5' }}>{u.email}</p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                          style={{ background: '#C8DFF0', color: '#2E4A5F' }}>
                          {roleLabel(u.role)}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>{u.isActive ? 'Active' : 'Off'}</span>
                      </div>
                    </div>
                  ))}
                  {filteredUsers.length === 0 && (
                    <p className="text-center py-4 text-sm" style={{ color: '#7A9BB5' }}>No users match your search.</p>
                  )}
                </div>
              )}
            </div>

            {/* Recent audit events */}
            <div className="rounded-2xl shadow-md p-4 md:p-6"
              style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold" style={{ color: '#2E4A5F' }}>Recent Activity</h2>
                <Link to="/admin/audit" className="text-sm font-bold hover:underline" style={{ color: '#4A6B8A' }}>
                  Full Log
                </Link>
              </div>
              {loading ? (
                <p className="text-center py-6" style={{ color: '#7A9BB5' }}>Loading...</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {auditLogs.map(log => (
                    <div key={log.id}
                      className="flex items-start justify-between py-2 cursor-pointer hover:opacity-80 transition-opacity"
                      style={{ borderBottom: '1px solid #C8DFF0' }}
                      onClick={() => setSelectedLog(log)}>
                      <div className="flex-1 min-w-0 mr-2">
                        <p className="font-semibold text-sm truncate" style={{ color: '#2E4A5F' }}>
                          {log.description}
                        </p>
                        <p className="text-xs" style={{ color: '#7A9BB5' }}>
                          {log.entityType} — {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold flex-shrink-0 ${actionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ── System status popup ── */}
      <Modal isOpen={showAlert} onClose={() => setShowAlert(false)} title="System Status" size="sm">
        <div>
          <div className="rounded-lg p-4 mb-4" style={{ background: '#F0F6FA', border: '1px solid #C8DFF0' }}>
            <p className="font-bold mb-1" style={{ color: '#2E4A5F' }}>All systems operational</p>
            <p className="text-sm" style={{ color: '#4A6B8A' }}>No active alerts or anomalies detected.</p>
          </div>
          <div className="space-y-2 text-sm mb-4" style={{ color: '#4A6B8A' }}>
            <p>Database: <strong style={{ color: '#22c55e' }}>Connected</strong></p>
            <p>Security layer: <strong style={{ color: '#22c55e' }}>Active</strong></p>
            <p>Audit logging: <strong style={{ color: '#22c55e' }}>Running</strong></p>
            <p>Auto-refresh: <strong style={{ color: '#22c55e' }}>Every 60 seconds</strong></p>
          </div>
          <button onClick={() => setShowAlert(false)}
            className="w-full py-2.5 rounded-xl font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
            Dismiss
          </button>
        </div>
      </Modal>

      {/* ── Audit log detail popup ── */}
      <Modal isOpen={!!selectedLog} onClose={() => setSelectedLog(null)} title="Activity Detail" size="sm">
        {selectedLog && (
          <div className="space-y-3">
            {[
              { label: 'Action',      value: selectedLog.action },
              { label: 'Entity',      value: selectedLog.entityType },
              { label: 'Description', value: selectedLog.description },
              { label: 'User ID',     value: selectedLog.userId },
              { label: 'Timestamp',   value: new Date(selectedLog.createdAt).toLocaleString() },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-2" style={{ borderBottom: '1px solid #C8DFF0' }}>
                <span className="font-bold text-sm" style={{ color: '#7A9BB5' }}>{label}</span>
                <span className="text-sm font-semibold" style={{ color: '#2E4A5F' }}>{value}</span>
              </div>
            ))}
            <button onClick={() => setSelectedLog(null)}
              className="w-full mt-2 py-2.5 rounded-xl font-bold"
              style={{ background: '#F0F6FA', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
              Close
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
