import { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PasswordStrength from '../../components/PasswordStrength';
import toast from 'react-hot-toast';

export default function ChangePassword() {
  const { user } = useAuth();
  const [form, setForm] = useState({ current: '', newPass: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.newPass !== form.confirm) { toast.error('New passwords do not match'); return; }
    if (form.newPass.length < 8) { toast.error('New password must be at least 8 characters'); return; }
    if (form.newPass === form.current) { toast.error('New password must be different from current password'); return; }

    setLoading(true);
    try {
      const res = await authAPI.changePassword(user!.email, form.current, form.newPass);
      if (res.data.success) {
        toast.success('Password changed successfully');
        setForm({ current: '', newPass: '', confirm: '' });
      } else {
        toast.error(res.data.message || 'Failed to change password');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { border: '2px solid #7A9BB5' };

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />

      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-lg mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold" style={{ color: '#2E4A5F' }}>Change Password</h1>
            <p className="mt-1" style={{ color: '#4A6B8A' }}>Update your account password securely</p>
          </div>

          <form onSubmit={handleSubmit}
            className="rounded-2xl shadow-xl p-6 md:p-8 space-y-5"
            style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>

            {/* Account info */}
            <div className="px-4 py-3 rounded-lg text-sm" style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
              Changing password for: <strong style={{ color: '#2E4A5F' }}>{user?.email}</strong>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Current Password</label>
              <input type="password" required className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={inputStyle}
                placeholder="Enter your current password"
                value={form.current} onChange={e => setForm({ ...form, current: e.target.value })} />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>New Password</label>
              <input type="password" required className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={inputStyle}
                placeholder="Enter new password (min. 8 characters)"
                value={form.newPass} onChange={e => setForm({ ...form, newPass: e.target.value })} />
              <PasswordStrength password={form.newPass} />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Confirm New Password</label>
              <input type="password" required className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={inputStyle}
                placeholder="Repeat new password"
                value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} />
              {form.confirm && form.newPass !== form.confirm && (
                <p className="text-xs mt-1" style={{ color: '#ef4444' }}>Passwords do not match</p>
              )}
              {form.confirm && form.newPass === form.confirm && form.confirm.length > 0 && (
                <p className="text-xs mt-1" style={{ color: '#22c55e' }}>Passwords match</p>
              )}
            </div>

            {/* Security tips */}
            <div className="rounded-lg p-4 text-sm space-y-1" style={{ background: 'rgba(30,50,75,0.35)', border: '1px solid #C8DFF0' }}>
              <p className="font-bold mb-2" style={{ color: '#2E4A5F' }}>Password requirements:</p>
              {[
                'At least 8 characters long',
                'Mix of uppercase and lowercase letters',
                'At least one number',
                'At least one special character (!@#$%)',
              ].map(tip => (
                <div key={tip} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#4A6B8A' }} />
                  <span style={{ color: '#4A6B8A' }}>{tip}</span>
                </div>
              ))}
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-white disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
              {loading ? 'Changing Password...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
