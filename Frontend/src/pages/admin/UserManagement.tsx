import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import { adminAPI, authAPI } from '../../services/api';
import toast from 'react-hot-toast';

// ── Types ─────────────────────────────────────────────────────────────────────
type Role = 'PATIENT' | 'LAB_TECHNICIAN' | 'HEALTHCARE_PROVIDER' | 'SYSTEM_ADMIN';

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  role: Role;
  active: boolean;
  createdAt?: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const roleLabel = (role: Role | string): string => {
  switch (role) {
    case 'HEALTHCARE_PROVIDER': return 'Doctor';
    case 'SYSTEM_ADMIN':        return 'Admin';
    case 'LAB_TECHNICIAN':      return 'Lab Technician';
    case 'PATIENT':             return 'Patient';
    default:                    return role;
  }
};

const roleBadgeStyle = (role: Role | string): React.CSSProperties => {
  const base: React.CSSProperties = {
    borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 800,
    color: '#fff', border: '1px solid rgba(255,255,255,0.25)',
    backdropFilter: 'blur(8px)', textShadow: '0 1px 3px rgba(0,0,0,0.5)',
  };
  switch (role) {
    case 'SYSTEM_ADMIN':        return { ...base, background: 'rgba(20,35,52,0.65)' };
    case 'HEALTHCARE_PROVIDER': return { ...base, background: 'rgba(30,50,75,0.65)' };
    case 'LAB_TECHNICIAN':      return { ...base, background: 'rgba(40,65,95,0.65)' };
    case 'PATIENT':             return { ...base, background: 'rgba(30,50,75,0.50)' };
    default:                    return { ...base, background: 'rgba(40,50,70,0.55)' };
  }
};

const MOCK_USERS: User[] = [
  { id: 1, firstName: 'Alice',  lastName: 'Mugisha',    email: 'alice@example.com',  phoneNumber: '+250780000001', role: 'PATIENT',             active: true,  createdAt: '2024-01-10' },
  { id: 2, firstName: 'Bob',    lastName: 'Nkurunziza', email: 'bob@example.com',    phoneNumber: '+250780000002', role: 'LAB_TECHNICIAN',      active: true,  createdAt: '2024-01-15' },
  { id: 3, firstName: 'Carol',  lastName: 'Uwimana',    email: 'carol@example.com',  phoneNumber: '+250780000003', role: 'HEALTHCARE_PROVIDER', active: false, createdAt: '2024-02-01' },
  { id: 4, firstName: 'David',  lastName: 'Habimana',   email: 'david@example.com',  phoneNumber: '+250780000004', role: 'PATIENT',             active: true,  createdAt: '2024-02-14' },
  { id: 5, firstName: 'Eve',    lastName: 'Ingabire',   email: 'eve@example.com',    phoneNumber: '+250780000005', role: 'SYSTEM_ADMIN',        active: true,  createdAt: '2024-03-01' },
];

const PAGE_SIZE = 10;

// ── Styles ────────────────────────────────────────────────────────────────────
const card: React.CSSProperties = {
  background: 'rgba(30,50,75,0.45)',
  border: '1px solid #C8DFF0',
  borderRadius: 16,
  padding: 24,
};

const btnPrimary: React.CSSProperties = {
  background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  padding: '8px 18px',
  fontWeight: 700,
  cursor: 'pointer',
  fontSize: 13,
};

const btnDanger: React.CSSProperties = {
  background: 'linear-gradient(135deg, #c0392b, #922b21)',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  padding: '6px 12px',
  fontWeight: 700,
  cursor: 'pointer',
  fontSize: 12,
};

const btnSecondary: React.CSSProperties = {
  background: 'rgba(30,50,75,0.35)',
  color: '#2E4A5F',
  border: '1px solid #C8DFF0',
  borderRadius: 8,
  padding: '6px 12px',
  fontWeight: 700,
  cursor: 'pointer',
  fontSize: 12,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  border: '1px solid #C8DFF0',
  borderRadius: 8,
  background: 'rgba(30,50,75,0.35)',
  color: '#2E4A5F',
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: 4,
  fontWeight: 700,
  color: '#2E4A5F',
  fontSize: 13,
};

// ── Main Component ────────────────────────────────────────────────────────────
export default function UserManagement() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [users, setUsers]           = useState<User[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | Role>('ALL');
  const [page, setPage]             = useState(1);

  // Modal visibility
  const [showCreate,     setShowCreate]     = useState(false);
  const [showEdit,       setShowEdit]       = useState(false);
  const [showDelete,     setShowDelete]     = useState(false);
  const [showReset,      setShowReset]      = useState(false);
  const [showView,       setShowView]       = useState(false);
  const [showToggle,     setShowToggle]     = useState(false);

  // Selected user for actions
  const [selected, setSelected] = useState<User | null>(null);

  // Create form
  const [createForm, setCreateForm] = useState({
    firstName: '', lastName: '', email: '', phoneNumber: '', password: '',
    role: 'LAB_TECHNICIAN' as 'LAB_TECHNICIAN' | 'HEALTHCARE_PROVIDER' | 'SYSTEM_ADMIN',
  });

  // Edit form
  const [editForm, setEditForm] = useState({
    firstName: '', lastName: '', phoneNumber: '', role: 'PATIENT' as Role,
  });

  // Reset password form
  const [newPassword, setNewPassword] = useState('');

  // Submitting flags
  const [submitting, setSubmitting] = useState(false);

  // ── Load users ─────────────────────────────────────────────────────────────
  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAllUsers();
      const data = res.data?.data ?? res.data;
      if (Array.isArray(data) && data.length > 0) {
        setUsers(data as User[]);
      } else {
        setUsers(MOCK_USERS);
      }
    } catch {
      setUsers(MOCK_USERS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  // ── Derived data ───────────────────────────────────────────────────────────
  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset to page 1 when filters change
  useEffect(() => { setPage(1); }, [search, roleFilter]);

  // Stats
  const total    = users.length;
  const active   = users.filter(u => u.active).length;
  const inactive = users.filter(u => !u.active).length;
  const patients = users.filter(u => u.role === 'PATIENT').length;
  const labStaff = users.filter(u => u.role === 'LAB_TECHNICIAN').length;
  const doctors  = users.filter(u => u.role === 'HEALTHCARE_PROVIDER').length;

  // ── Action handlers ────────────────────────────────────────────────────────
  const openEdit = (u: User) => {
    setSelected(u);
    setEditForm({ firstName: u.firstName, lastName: u.lastName, phoneNumber: u.phoneNumber ?? '', role: u.role });
    setShowEdit(true);
  };

  const openDelete = (u: User) => { setSelected(u); setShowDelete(true); };
  const openReset  = (u: User) => { setSelected(u); setNewPassword(''); setShowReset(true); };
  const openView   = (u: User) => { setSelected(u); setShowView(true); };
  const openToggle = (u: User) => { setSelected(u); setShowToggle(true); };

  const handleCreate = async () => {
    if (!createForm.firstName || !createForm.lastName || !createForm.email || !createForm.password) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      await authAPI.register(createForm);
      toast.success('User created successfully.');
      setShowCreate(false);
      setCreateForm({ firstName: '', lastName: '', email: '', phoneNumber: '', password: '', role: 'LAB_TECHNICIAN' });
      await loadUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to create user.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.editUser(selected.id, editForm);
      toast.success('User updated successfully.');
      setShowEdit(false);
      await loadUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to update user.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.deleteUser(selected.id);
      toast.success('User deleted.');
      setShowDelete(false);
      setUsers(prev => prev.filter(u => u.id !== selected.id));
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to delete user.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    if (!selected || !newPassword) { toast.error('Enter a new password.'); return; }
    setSubmitting(true);
    try {
      await adminAPI.adminResetPassword(selected.id, newPassword);
      toast.success('Password reset successfully.');
      setShowReset(false);
      setNewPassword('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.setUserStatus(selected.id, !selected.active);
      toast.success(`User ${selected.active ? 'deactivated' : 'activated'}.`);
      setShowToggle(false);
      setUsers(prev => prev.map(u => u.id === selected.id ? { ...u, active: !u.active } : u));
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to update status.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh' }} className="page-bg">
      <Sidebar />

      <div className="md:ml-60 pt-16 md:pt-0 p-4 md:p-8">

        {/* Page header */}
        <div className="mb-6">
          <h1 style={{ color: '#2E4A5F', fontSize: 26, fontWeight: 900, letterSpacing: 1 }}>User Management</h1>
          <p style={{ color: '#7A9BB5', fontSize: 14, marginTop: 2 }}>Manage all system users, roles, and access.</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {[
            { label: 'Total Users',  value: total,    bg: 'rgba(30,50,75,0.55)',   fg: '#fff' },
            { label: 'Active',       value: active,   bg: 'rgba(20,70,40,0.55)',   fg: '#fff' },
            { label: 'Inactive',     value: inactive, bg: 'rgba(100,20,20,0.55)',  fg: '#fff' },
            { label: 'Patients',     value: patients, bg: 'rgba(30,50,75,0.45)',   fg: '#fff' },
            { label: 'Lab Staff',    value: labStaff, bg: 'rgba(30,50,75,0.55)',   fg: '#fff' },
            { label: 'Doctors',      value: doctors,  bg: 'rgba(30,50,75,0.55)',   fg: '#fff' },
          ].map(s => (
            <div key={s.label} style={{ background: s.bg, color: s.fg, borderRadius: 12, padding: '14px 16px', textAlign: 'center', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.20)', boxShadow: '0 4px 20px rgba(0,0,0,0.20)' }}>
              <div style={{ fontSize: 26, fontWeight: 900 }}>{s.value}</div>
              <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.85, marginTop: 2 }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div style={{ ...card, marginBottom: 20 }}>
          <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full">
              {/* Search */}
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ ...inputStyle, maxWidth: 320 }}
              />
              {/* Role filter */}
              <select
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value as 'ALL' | Role)}
                style={{ ...inputStyle, maxWidth: 220 }}
              >
                <option value="ALL">All Roles</option>
                <option value="PATIENT">Patient</option>
                <option value="LAB_TECHNICIAN">Lab Technician</option>
                <option value="HEALTHCARE_PROVIDER">Doctor</option>
                <option value="SYSTEM_ADMIN">Admin</option>
              </select>
            </div>
            <button style={btnPrimary} onClick={() => setShowCreate(true)}>
              + Create User
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#7A9BB5', fontWeight: 700 }}>Loading users...</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#7A9BB5', fontWeight: 700 }}>No users found.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ background: '#2E4A5F', color: '#fff' }}>
                    {['Name', 'Email', 'Phone', 'Role', 'Status', 'Created', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontWeight: 800, fontSize: 12, letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h.toUpperCase()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((u, i) => (
                    <tr
                      key={u.id}
                      style={{ background: i % 2 === 0 ? 'rgba(30,50,75,0.45)' : 'rgba(30,50,75,0.35)', borderBottom: '1px solid #C8DFF0' }}
                    >
                      <td style={{ padding: '11px 14px', fontWeight: 700, color: '#2E4A5F', whiteSpace: 'nowrap' }}>
                        {u.firstName} {u.lastName}
                      </td>
                      <td style={{ padding: '11px 14px', color: '#4A6B8A' }}>{u.email}</td>
                      <td style={{ padding: '11px 14px', color: '#7A9BB5', whiteSpace: 'nowrap' }}>{u.phoneNumber ?? '—'}</td>
                      <td style={{ padding: '11px 14px' }}>
                        <span style={{ ...roleBadgeStyle(u.role), borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 800 }}>
                          {roleLabel(u.role)}
                        </span>
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        <span style={{
                          background: u.active ? 'rgba(20,70,40,0.55)' : 'rgba(100,20,20,0.55)',
                          color: '#fff',
                          border: `1px solid ${u.active ? 'rgba(100,220,130,0.35)' : 'rgba(255,100,100,0.35)'}`,
                          backdropFilter: 'blur(8px)',
                          borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 800,
                          textShadow: '0 1px 3px rgba(0,0,0,0.5)',
                        }}>
                          {u.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '11px 14px', color: '#7A9BB5', whiteSpace: 'nowrap', fontSize: 12 }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          <button style={{ ...btnSecondary, fontSize: 11 }} onClick={() => openView(u)}>View</button>
                          <button style={{ ...btnSecondary, fontSize: 11 }} onClick={() => openEdit(u)}>Edit</button>
                          <button style={{ ...btnSecondary, fontSize: 11 }} onClick={() => openReset(u)}>Reset Pwd</button>
                          <button
                          style={{ ...btnSecondary, fontSize: 11, color: '#fff', borderColor: 'rgba(255,255,255,0.30)' }}
                            onClick={() => openToggle(u)}
                          >
                            {u.active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button style={{ ...btnDanger, fontSize: 11 }} onClick={() => openDelete(u)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && filtered.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderTop: '1px solid #C8DFF0', background: 'rgba(30,50,75,0.35)' }}>
              <span style={{ color: '#7A9BB5', fontSize: 13 }}>
                Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  style={{ ...btnSecondary, opacity: page === 1 ? 0.4 : 1 }}
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                >
                  ← Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    style={{
                      ...btnSecondary,
                      background: p === page ? '#2E4A5F' : 'rgba(30,50,75,0.35)',
                      color: p === page ? '#fff' : '#2E4A5F',
                      minWidth: 32,
                    }}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  style={{ ...btnSecondary, opacity: page === totalPages ? 0.4 : 1 }}
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── CREATE USER MODAL ─────────────────────────────────────────────── */}
        <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New User" size="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label style={labelStyle}>First Name *</label>
                <input
                  style={inputStyle}
                  value={createForm.firstName}
                  onChange={e => setCreateForm(f => ({ ...f, firstName: e.target.value }))}
                  placeholder="First name"
                />
              </div>
              <div>
                <label style={labelStyle}>Last Name *</label>
                <input
                  style={inputStyle}
                  value={createForm.lastName}
                  onChange={e => setCreateForm(f => ({ ...f, lastName: e.target.value }))}
                  placeholder="Last name"
                />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Email *</label>
              <input
                style={inputStyle}
                type="email"
                value={createForm.email}
                onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))}
                placeholder="user@example.com"
              />
            </div>
            <div>
              <label style={labelStyle}>Phone Number</label>
              <input
                style={inputStyle}
                value={createForm.phoneNumber}
                onChange={e => setCreateForm(f => ({ ...f, phoneNumber: e.target.value }))}
                placeholder="+250780000000"
              />
            </div>
            <div>
              <label style={labelStyle}>Password *</label>
              <input
                style={inputStyle}
                type="password"
                value={createForm.password}
                onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Minimum 8 characters"
              />
            </div>
            <div>
              <label style={labelStyle}>Role *</label>
              <select
                style={inputStyle}
                value={createForm.role}
                onChange={e => setCreateForm(f => ({ ...f, role: e.target.value as typeof createForm.role }))}
              >
                <option value="LAB_TECHNICIAN">Lab Technician</option>
                <option value="HEALTHCARE_PROVIDER">Doctor</option>
                <option value="SYSTEM_ADMIN">Admin</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <button style={btnSecondary} onClick={() => setShowCreate(false)} disabled={submitting}>Cancel</button>
              <button style={btnPrimary} onClick={handleCreate} disabled={submitting}>
                {submitting ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </div>
        </Modal>

        {/* ── EDIT USER MODAL ───────────────────────────────────────────────── */}
        <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit User" size="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label style={labelStyle}>First Name</label>
                <input
                  style={inputStyle}
                  value={editForm.firstName}
                  onChange={e => setEditForm(f => ({ ...f, firstName: e.target.value }))}
                />
              </div>
              <div>
                <label style={labelStyle}>Last Name</label>
                <input
                  style={inputStyle}
                  value={editForm.lastName}
                  onChange={e => setEditForm(f => ({ ...f, lastName: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Phone Number</label>
              <input
                style={inputStyle}
                value={editForm.phoneNumber}
                onChange={e => setEditForm(f => ({ ...f, phoneNumber: e.target.value }))}
                placeholder="+250780000000"
              />
            </div>
            <div>
              <label style={labelStyle}>Role</label>
              <select
                style={inputStyle}
                value={editForm.role}
                onChange={e => setEditForm(f => ({ ...f, role: e.target.value as Role }))}
              >
                <option value="PATIENT">Patient</option>
                <option value="LAB_TECHNICIAN">Lab Technician</option>
                <option value="HEALTHCARE_PROVIDER">Doctor</option>
                <option value="SYSTEM_ADMIN">Admin</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <button style={btnSecondary} onClick={() => setShowEdit(false)} disabled={submitting}>Cancel</button>
              <button style={btnPrimary} onClick={handleEdit} disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </Modal>

        {/* ── DELETE CONFIRMATION MODAL ─────────────────────────────────────── */}
        <Modal isOpen={showDelete} onClose={() => setShowDelete(false)} title="Delete User" size="sm">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⚠️</div>
            <p style={{ color: '#2E4A5F', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
              Delete {selected?.firstName} {selected?.lastName}?
            </p>
            <p style={{ color: '#7A9BB5', fontSize: 13, marginBottom: 20 }}>
              This action is permanent and cannot be undone. All data associated with this user will be removed.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button style={btnSecondary} onClick={() => setShowDelete(false)} disabled={submitting}>Cancel</button>
              <button style={btnDanger} onClick={handleDelete} disabled={submitting}>
                {submitting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </Modal>

        {/* ── RESET PASSWORD MODAL ──────────────────────────────────────────── */}
        <Modal isOpen={showReset} onClose={() => setShowReset(false)} title="Reset Password" size="sm">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ color: '#7A9BB5', fontSize: 13 }}>
              Set a new password for <strong style={{ color: '#2E4A5F' }}>{selected?.firstName} {selected?.lastName}</strong>.
            </p>
            <div>
              <label style={labelStyle}>New Password *</label>
              <input
                style={inputStyle}
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button style={btnSecondary} onClick={() => setShowReset(false)} disabled={submitting}>Cancel</button>
              <button style={btnPrimary} onClick={handleReset} disabled={submitting}>
                {submitting ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </div>
        </Modal>

        {/* ── VIEW USER MODAL ───────────────────────────────────────────────── */}
        <Modal isOpen={showView} onClose={() => setShowView(false)} title="User Details" size="md">
          {selected && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: 24, fontWeight: 900,
                }}>
                  {selected.firstName[0]}{selected.lastName[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 900, fontSize: 18, color: '#2E4A5F' }}>
                    {selected.firstName} {selected.lastName}
                  </div>
                  <span style={{ ...roleBadgeStyle(selected.role), borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 800 }}>
                    {roleLabel(selected.role)}
                  </span>
                </div>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: 'Email',    value: selected.email },
                  { label: 'Phone',    value: selected.phoneNumber ?? '—' },
                  { label: 'Status',   value: selected.active ? 'Active' : 'Inactive' },
                  { label: 'Created',  value: selected.createdAt ? new Date(selected.createdAt).toLocaleDateString() : '—' },
                  { label: 'User ID',  value: String(selected.id) },
                  { label: 'Role',     value: roleLabel(selected.role) },
                ].map(row => (
                  <div key={row.label} style={{ background: 'rgba(30,50,75,0.35)', borderRadius: 8, padding: '10px 14px' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#7A9BB5', marginBottom: 2 }}>{row.label.toUpperCase()}</div>
                    <div style={{ fontWeight: 700, color: '#2E4A5F', fontSize: 14 }}>{row.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                <button style={btnPrimary} onClick={() => setShowView(false)}>Close</button>
              </div>
            </div>
          )}
        </Modal>

        {/* ── ACTIVATE / DEACTIVATE MODAL ───────────────────────────────────── */}
        <Modal isOpen={showToggle} onClose={() => setShowToggle(false)} title={selected?.active ? 'Deactivate User' : 'Activate User'} size="sm">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{selected?.active ? '🔒' : '🔓'}</div>
            <p style={{ color: '#2E4A5F', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
              {selected?.active ? 'Deactivate' : 'Activate'} {selected?.firstName} {selected?.lastName}?
            </p>
            <p style={{ color: '#7A9BB5', fontSize: 13, marginBottom: 20 }}>
              {selected?.active
                ? 'This user will no longer be able to log in until reactivated.'
                : 'This user will regain access to the system.'}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button style={btnSecondary} onClick={() => setShowToggle(false)} disabled={submitting}>Cancel</button>
              <button
                style={selected?.active ? btnDanger : { ...btnPrimary, background: 'rgba(20,70,40,0.65)', border: '1px solid rgba(100,220,130,0.40)' }}
                onClick={handleToggle}
                disabled={submitting}
              >
                {submitting ? 'Updating...' : (selected?.active ? 'Deactivate' : 'Activate')}
              </button>
            </div>
          </div>
        </Modal>

      </div>
    </div>
  );
}
