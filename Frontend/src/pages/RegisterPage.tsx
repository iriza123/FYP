import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import type { UserRole } from '../types';
import PasswordStrength from '../components/PasswordStrength';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '', password: '', confirmPassword: '',
    firstName: '', lastName: '', phoneNumber: '', role: 'PATIENT' as UserRole,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (formData.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const { confirmPassword, ...registerData } = formData;
      const response = await authAPI.register(registerData);
      if (response.data?.success && response.data?.data) {
        login(response.data.data);
        toast.success('Account created successfully!');
        navigate('/redirect');
      } else {
        toast.error(response.data?.message || 'Registration failed. Please try again.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inp: React.CSSProperties = {
    width: '100%', padding: '13px 16px', borderRadius: 10,
    border: '1.5px solid rgba(255,255,255,0.3)',
    background: 'rgba(255,255,255,0.12)',
    color: '#fff', fontSize: 15, outline: 'none',
    boxSizing: 'border-box', backdropFilter: 'blur(4px)',
    fontFamily: "'Times New Roman', Times, serif",
  };

  const lbl: React.CSSProperties = {
    display: 'block', fontSize: 11, fontWeight: 800,
    letterSpacing: '0.1em', color: 'rgba(200,223,240,0.85)',
    marginBottom: 6, textTransform: 'uppercase',
    textShadow: '0 1px 4px rgba(0,0,0,0.4)',
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'transparent', fontFamily: "'Times New Roman', Times, serif" }}>
      <div style={{ width: '100%', maxWidth: 580, animation: 'fadeIn 0.4s ease' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 10,
            background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)', borderRadius: 14,
            padding: '10px 20px',
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: 8,
              background: 'linear-gradient(135deg,#4A6B8A,#2E4A5F)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#C8DFF0', fontWeight: 900, fontSize: 15,
            }}>L</div>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 18, letterSpacing: '0.04em', textShadow: '0 1px 6px rgba(0,0,0,0.4)' }}>LabLink</span>
          </div>
          <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 900, marginTop: 20, textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>Create Account</h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, marginTop: 4, textShadow: '0 1px 6px rgba(0,0,0,0.4)' }}>Join LabLink to access your health data</p>
        </div>

        {/* Form — fully transparent */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={lbl}>First Name</label>
              <input type="text" style={inp} placeholder="John"
                value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} required />
            </div>
            <div>
              <label style={lbl}>Last Name</label>
              <input type="text" style={inp} placeholder="Doe"
                value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} required />
            </div>
          </div>

          <div>
            <label style={lbl}>Email Address</label>
            <input type="email" style={inp} placeholder="john.doe@example.com"
              value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
          </div>

          <div>
            <label style={lbl}>Phone Number</label>
            <input type="tel" style={inp} placeholder="+250788123456"
              value={formData.phoneNumber} onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={lbl}>Password</label>
              <input type="password" style={inp} placeholder="••••••••"
                value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
              <PasswordStrength password={formData.password} />
            </div>
            <div>
              <label style={lbl}>Confirm Password</label>
              <input type="password" style={inp} placeholder="••••••••"
                value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} required />
            </div>
          </div>

          <button type="submit" disabled={loading}
            style={{
              width: '100%', padding: '14px', borderRadius: 10, border: 'none',
              background: 'linear-gradient(135deg,#C8DFF0,#7A9BB5)',
              color: '#2E4A5F', fontSize: 14, fontWeight: 900,
              letterSpacing: '0.08em', cursor: 'pointer',
              fontFamily: "'Times New Roman', Times, serif",
              opacity: loading ? 0.6 : 1,
              boxShadow: '0 4px 20px rgba(0,0,0,0.35)',
              transition: 'all 0.2s', marginTop: 4,
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.45)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.35)'; }}
          >
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT →'}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.25)' }} />
          <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, letterSpacing: '0.08em' }}>OR</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.25)' }} />
        </div>

        {/* Google */}
        <button type="button"
          onClick={() => window.location.href = 'http://localhost:8080/api/oauth2/authorization/google'}
          style={{
            width: '100%', padding: '13px', borderRadius: 10,
            border: '1.5px solid rgba(255,255,255,0.3)',
            background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)',
            color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            fontFamily: "'Times New Roman', Times, serif",
            boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.22)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          Continue with Google
        </button>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 24, textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#C8DFF0', fontWeight: 800, textDecoration: 'underline' }}>
            Sign in
          </Link>
        </p>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        input::placeholder { color: rgba(200,223,240,0.4) !important; }
        input:focus { border-color: rgba(200,223,240,0.7) !important; background: rgba(255,255,255,0.18) !important; }
      `}</style>
    </div>
  );
}
