import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OAuth2Callback() {
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    if (error) { navigate('/?error=' + error); return; }

    const token        = params.get('token');
    const refreshToken = params.get('refreshToken');
    const userId       = params.get('userId');
    const email        = params.get('email');
    const role         = params.get('role');
    const firstName    = params.get('firstName');
    const lastName     = params.get('lastName');

    if (!token || !userId || !role) { navigate('/?error=oauth2_missing_params'); return; }

    login({
      token, refreshToken: refreshToken || '', type: 'Bearer',
      userId: Number(userId), email: email || '', role: role as any,
      firstName: firstName || '', lastName: lastName || '',
    });

    if (role === 'SYSTEM_ADMIN') navigate('/admin');
    else if (role === 'LAB_TECHNICIAN') navigate('/lab');
    else if (role === 'HEALTHCARE_PROVIDER') navigate('/provider');
    else navigate('/dashboard');
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center"
      style={{ background: 'transparent' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 56, height: 56, borderRadius: '50%',
          border: '4px solid rgba(200,223,240,0.3)',
          borderTopColor: '#C8DFF0',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 20px',
        }} />
        <p style={{ color: '#fff', fontWeight: 700, fontSize: 16, textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
          Signing you in with Google...
        </p>
        <p style={{ color: 'rgba(200,223,240,0.6)', fontSize: 13, marginTop: 6 }}>Please wait</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
