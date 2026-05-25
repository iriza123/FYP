import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import type { UserRole } from '../types';

export default function LandingPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState<'home' | 'login' | 'register'>('home');

  // Login state
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [registerData, setRegisterData] = useState({
    firstName: '', lastName: '', email: '', password: '',
    confirmPassword: '', phoneNumber: '', role: 'PATIENT' as UserRole,
  });
  const [registerError, setRegisterError] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const response = await authAPI.login(loginData);
      if (response.data?.success && response.data?.data) {
        login(response.data.data);
        navigate('/redirect');
      } else {
        setLoginError(response.data?.message || 'Login failed. Please try again.');
      }
    } catch (err: any) {
      setLoginError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');
    if (registerData.password !== registerData.confirmPassword) {
      setRegisterError('Passwords do not match'); return;
    }
    if (registerData.password.length < 8) {
      setRegisterError('Password must be at least 8 characters'); return;
    }
    setRegisterLoading(true);
    try {
      const { confirmPassword, ...payload } = registerData;
      const response = await authAPI.register(payload);
      if (response.data?.success && response.data?.data) {
        login(response.data.data);
        navigate('/redirect');
      }
    } catch (err: any) {
      setRegisterError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setRegisterLoading(false);
    }
  };

  // Shared input style
  const inp: React.CSSProperties = {
    width: '100%',
    padding: '13px 16px',
    borderRadius: 10,
    border: '1.5px solid rgba(200,223,240,0.35)',
    background: 'rgba(255,255,255,0.12)',
    color: '#fff',
    fontSize: 15,
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: "'Times New Roman', Times, serif",
    backdropFilter: 'blur(4px)',
    transition: 'border-color 0.2s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: '#fff',
    marginBottom: 6,
    textTransform: 'uppercase',
    textShadow: '0 1px 6px rgba(0,0,0,0.5)',
  };

  const primaryBtn: React.CSSProperties = {
    width: '100%',
    padding: '14px',
    borderRadius: 10,
    border: 'none',
    background: 'rgba(255,255,255,0.18)',
    backdropFilter: 'blur(10px)',
    color: '#fff',
    fontSize: 14,
    fontWeight: 900,
    letterSpacing: '0.08em',
    cursor: 'pointer',
    fontFamily: "'Times New Roman', Times, serif",
    transition: 'all 0.2s',
    textShadow: '0 1px 4px rgba(0,0,0,0.3)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
  };

  const ghostBtn: React.CSSProperties = {
    width: '100%',
    padding: '14px',
    borderRadius: 10,
    border: '1.5px solid rgba(255,255,255,0.45)',
    background: 'transparent',
    color: '#fff',
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: '0.06em',
    cursor: 'pointer',
    fontFamily: "'Times New Roman', Times, serif",
    transition: 'all 0.2s',
    textShadow: '0 1px 4px rgba(0,0,0,0.3)',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Times New Roman', Times, serif",
        overflow: 'hidden',
      }}
    >
      {/* ── Full-screen background image with semi-transparent filter ── */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          backgroundImage: 'url(/laboratory.png), url(/lab.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: 'brightness(0.50) saturate(0.75) opacity(0.85)',
        }}
      />
      {/* Dark overlay — lighter so image shows through hero */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          background: 'linear-gradient(135deg, rgba(20,35,50,0.52) 0%, rgba(46,74,95,0.42) 50%, rgba(20,35,50,0.55) 100%)',
        }}
      />

      {/* ── Top logo bar ── */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'clamp(12px, 3vw, 18px) clamp(16px, 5vw, 40px)',
          background: 'rgba(20,35,50,0.45)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(200,223,240,0.12)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              color: '#C8DFF0',
              fontSize: 16,
              border: '1.5px solid rgba(200,223,240,0.3)',
            }}
          >
            L
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 900, fontSize: 18, letterSpacing: '0.04em' }}>LabLink</div>
            <div style={{ color: 'rgba(200,223,240,0.65)', fontSize: 10, letterSpacing: '0.08em' }}>LABORATORY RESULTS SYSTEM</div>
          </div>
        </div>

        {mode !== 'home' && (
          <button
            onClick={() => setMode('home')}
            style={{
              padding: '9px 18px',
              borderRadius: 8,
              border: '1.5px solid rgba(200,223,240,0.3)',
              background: 'transparent',
              color: 'rgba(200,223,240,0.8)',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: "'Times New Roman', Times, serif",
              letterSpacing: '0.06em',
            }}
          >
            ← BACK
          </button>
        )}
      </div>

      {/* ── Main content area ── */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          width: '100%',
          maxWidth: 'min(520px, 100vw)',
          padding: '0 16px',
          marginTop: 80,
          boxSizing: 'border-box',
        }}
      >

        {/* ══ HOME SCREEN ══ */}
        {mode === 'home' && (
          <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease' }}>
            <div style={{ background: 'transparent', border: 'none', padding: '52px 24px 44px' }}>

              {/* Headline */}
              <h1 style={{
                color: '#fff',
                fontSize: 'clamp(1.8rem, 8vw, 2.9rem)',
                fontWeight: 900,
                lineHeight: 1.15,
                marginBottom: 20,
                letterSpacing: '-0.01em',
                textShadow: '0 3px 20px rgba(0,0,0,0.7), 0 1px 6px rgba(0,0,0,0.5)',
              }}>
                ONLINE LAB SERVICES
              </h1>

              {/* Sub-headline */}
              <p style={{
                color: '#fff',
                fontSize: 20,
                fontWeight: 600,
                lineHeight: 1.5,
                maxWidth: 420,
                margin: '0 auto 44px',
                textShadow: '0 2px 12px rgba(0,0,0,0.65)',
                letterSpacing: '0.01em',
              }}>
                Easy Access to Lab Results
              </p>

              {/* Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 420, margin: '0 auto' }}>
                <button
                  onClick={() => setMode('register')}
                  style={{
                    width: '100%', padding: '17px', borderRadius: 10,
                    border: '2px solid rgba(255,255,255,0.7)',
                    background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(12px)',
                    color: '#fff', fontSize: 15, fontWeight: 900, letterSpacing: '0.1em',
                    cursor: 'pointer', fontFamily: "'Times New Roman', Times, serif",
                    textShadow: '0 1px 6px rgba(0,0,0,0.4)',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.30)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.4)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)'; }}
                >
                  GET STARTED
                </button>
                <button
                  onClick={() => setMode('login')}
                  style={{
                    width: '100%', padding: '17px', borderRadius: 10,
                    border: '1.5px solid rgba(255,255,255,0.45)',
                    background: 'transparent',
                    color: '#fff', fontSize: 15, fontWeight: 700, letterSpacing: '0.08em',
                    cursor: 'pointer', fontFamily: "'Times New Roman', Times, serif",
                    textShadow: '0 1px 6px rgba(0,0,0,0.4)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  SIGN IN
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══ LOGIN FORM ══ */}
        {mode === 'login' && (
          <div
            style={{
              background: 'transparent',
              borderRadius: 24,
              border: 'none',
              padding: '44px 24px',
              animation: 'fadeIn 0.35s ease',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <h2 style={{ color: '#fff', fontSize: 28, fontWeight: 900, marginBottom: 6, textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>Welcome back</h2>
              <p style={{ color: '#fff', fontSize: 14, textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}>Sign in to access your lab results</p>
            </div>

            {loginError && (
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 10,
                  marginBottom: 20,
                  fontSize: 13,
                  background: 'rgba(239,68,68,0.25)',
                  color: '#fca5a5',
                  border: '1px solid rgba(239,68,68,0.4)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  style={inp}
                  placeholder="you@example.com"
                  value={loginData.email}
                  onChange={e => setLoginData({ ...loginData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label style={labelStyle}>Password</label>
                <input
                  type="password"
                  style={inp}
                  placeholder="••••••••"
                  value={loginData.password}
                  onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                  required
                />
              </div>

              <div style={{ textAlign: 'right', marginTop: -8 }}>
                <button type="button" style={{ background: 'none', border: 'none', color: '#fff', fontSize: 12, cursor: 'pointer', fontFamily: "'Times New Roman', Times, serif", textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                style={{ ...primaryBtn, opacity: loginLoading ? 0.6 : 1, boxShadow: '0 4px 20px rgba(0,0,0,0.35)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.45)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.35)'; }}
              >
                {loginLoading ? 'SIGNING IN...' : 'SIGN IN →'}
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.25)' }} />
              <span style={{ color: '#fff', fontSize: 11, letterSpacing: '0.08em', textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>OR</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.25)' }} />
            </div>

            {/* Google */}
            <button
              type="button"
              onClick={() => window.location.href = 'http://localhost:8080/api/oauth2/authorization/google'}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: 10,
                border: '1.5px solid rgba(255,255,255,0.35)',
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(10px)',
                color: '#fff',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                fontFamily: "'Times New Roman', Times, serif",
                boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
                textShadow: '0 1px 4px rgba(0,0,0,0.3)',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Continue with Google
            </button>

            <p style={{ textAlign: 'center', fontSize: 13, color: '#fff', marginTop: 20, textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
              Don't have an account?{' '}
              <button
                onClick={() => setMode('register')}
                style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: 13, fontFamily: "'Times New Roman', Times, serif", textDecoration: 'underline' }}
              >
                Create one
              </button>
            </p>
          </div>
        )}

        {/* ══ REGISTER FORM ══ */}
        {mode === 'register' && (
          <div
            style={{
              background: 'transparent',
              borderRadius: 24,
              border: 'none',
              padding: '44px 24px',
              animation: 'fadeIn 0.35s ease',
              maxHeight: 'calc(100vh - 120px)',
              overflowY: 'auto',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <h2 style={{ color: '#fff', fontSize: 28, fontWeight: 900, marginBottom: 6, textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>Create account</h2>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}>Join LabLink</p>
            </div>

            {registerError && (
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 10,
                  marginBottom: 20,
                  fontSize: 13,
                  background: 'rgba(239,68,68,0.25)',
                  color: '#fca5a5',
                  border: '1px solid rgba(239,68,68,0.4)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                {registerError}
              </div>
            )}

            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input type="text" style={inp} placeholder="John"
                    value={registerData.firstName} onChange={e => setRegisterData({ ...registerData, firstName: e.target.value })} required />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input type="text" style={inp} placeholder="Doe"
                    value={registerData.lastName} onChange={e => setRegisterData({ ...registerData, lastName: e.target.value })} required />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input type="email" style={inp} placeholder="you@example.com"
                  value={registerData.email} onChange={e => setRegisterData({ ...registerData, email: e.target.value })} required />
              </div>

              <div>
                <label style={labelStyle}>Phone Number</label>
                <input type="tel" style={inp} placeholder="+250788123456"
                  value={registerData.phoneNumber} onChange={e => setRegisterData({ ...registerData, phoneNumber: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Password</label>
                  <input type="password" style={inp} placeholder="••••••••"
                    value={registerData.password} onChange={e => setRegisterData({ ...registerData, password: e.target.value })} required />
                </div>
                <div>
                  <label style={labelStyle}>Confirm</label>
                  <input type="password" style={inp} placeholder="••••••••"
                    value={registerData.confirmPassword} onChange={e => setRegisterData({ ...registerData, confirmPassword: e.target.value })} required />
                </div>
              </div>

              <button
                type="submit"
                disabled={registerLoading}
                style={{ ...primaryBtn, opacity: registerLoading ? 0.6 : 1, marginTop: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.35)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.45)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.35)'; }}
              >
                {registerLoading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT →'}
              </button>
            </form>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.25)' }} />
              <span style={{ color: '#fff', fontSize: 11, letterSpacing: '0.08em', textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>OR</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.25)' }} />
            </div>

            {/* Google */}
            <button
              type="button"
              onClick={() => window.location.href = 'http://localhost:8080/api/oauth2/authorization/google'}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: 10,
                border: '1.5px solid rgba(255,255,255,0.35)',
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(10px)',
                color: '#fff',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                fontFamily: "'Times New Roman', Times, serif",
                boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
                textShadow: '0 1px 4px rgba(0,0,0,0.3)',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Continue with Google
            </button>

            <p style={{ textAlign: 'center', fontSize: 13, color: '#fff', marginTop: 20, textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
              Already have an account?{' '}
              <button
                onClick={() => setMode('login')}
                style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: 13, fontFamily: "'Times New Roman', Times, serif", textDecoration: 'underline' }}
              >
                Sign in
              </button>
            </p>
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          textAlign: 'center',
          padding: '14px',
          background: 'rgba(20,35,50,0.4)',
          backdropFilter: 'blur(8px)',
          borderTop: '1px solid rgba(200,223,240,0.08)',
          color: 'rgba(200,223,240,0.4)',
          fontSize: 11,
          letterSpacing: '0.06em',
        }}
      >
        © 2026 LABLINK · SECURE MEDICAL LABORATORY MANAGEMENT · ALL RIGHTS RESERVED
      </div>

      {/* Fade-in animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        input::placeholder { color: rgba(200,223,240,0.4); }
        input:focus { border-color: rgba(200,223,240,0.6) !important; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(200,223,240,0.3); border-radius: 4px; }
      `}</style>
    </div>
  );
}
