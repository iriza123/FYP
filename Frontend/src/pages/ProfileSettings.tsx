import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { patientAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Patient } from '../types';

export default function ProfileSettings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [profile, setProfile] = useState<Partial<Patient>>({
    firstName: '', lastName: '', email: '', phoneNumber: '',
    dateOfBirth: '', gender: undefined, address: '', city: '', country: '',
    medicalHistory: '', allergies: '', insuranceProvider: '', insuranceNumber: '',
    emergencyContactName: '', emergencyContactPhone: '', emergencyContactRelation: '',
  });

  useEffect(() => { if (user?.userId) loadProfile(); }, [user]);

  const loadProfile = async () => {
    try {
      const response = await patientAPI.getProfile(user!.userId);
      if (response.data.success) setProfile(response.data.data);
    } catch (error) { console.error('Failed to load profile:', error); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setMessage('');
    try {
      const response = await patientAPI.updateProfile(profile.id!, profile);
      if (response.data.success) { setMessage('Profile updated successfully!'); setTimeout(() => navigate('/dashboard'), 2000); }
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to update profile');
    } finally { setLoading(false); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const inputStyle = { border: '2px solid #7A9BB5' };
  const labelStyle = { color: '#2E4A5F' };
  const sectionStyle = { color: '#2E4A5F' };

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />
      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold" style={sectionStyle}>Profile Settings</h1>
            <p className="mt-1" style={{ color: '#4A6B8A' }}>Update your personal information and medical details</p>
          </div>

          {message && (
            <div className={`mb-6 p-4 rounded-lg ${message.includes('success') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="rounded-2xl shadow-xl p-4 md:p-8 space-y-8"
            style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>

            {/* Personal Information */}
            <div>
              <h2 className="text-xl font-semibold mb-4" style={sectionStyle}>Personal Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>First Name</label>
                  <input type="text" name="firstName" value={profile.firstName} onChange={handleChange} required
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Last Name</label>
                  <input type="text" name="lastName" value={profile.lastName} onChange={handleChange} required
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Email</label>
                  <input type="email" name="email" value={profile.email} onChange={handleChange} disabled
                    className="w-full px-4 py-3 rounded-lg"
                    style={{ border: '1px solid #C8DFF0', background: 'rgba(30,50,75,0.35)', color: '#7A9BB5' }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Phone Number</label>
                  <input type="tel" name="phoneNumber" value={profile.phoneNumber} onChange={handleChange} required
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Date of Birth</label>
                  <input type="date" name="dateOfBirth" value={profile.dateOfBirth} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Gender</label>
                  <select name="gender" value={profile.gender || ''} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle}>
                    <option value="">Select Gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <h2 className="text-xl font-semibold mb-4" style={sectionStyle}>Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Street Address</label>
                  <input type="text" name="address" value={profile.address} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>City</label>
                  <input type="text" name="city" value={profile.city} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Country</label>
                  <input type="text" name="country" value={profile.country} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
              </div>
            </div>

            {/* Medical Information */}
            <div>
              <h2 className="text-xl font-semibold mb-4" style={sectionStyle}>Medical Information</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Medical History</label>
                  <textarea name="medicalHistory" value={profile.medicalHistory} onChange={handleChange} rows={3}
                    placeholder="Any relevant medical conditions or history..."
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Allergies</label>
                  <textarea name="allergies" value={profile.allergies} onChange={handleChange} rows={2}
                    placeholder="List any known allergies..."
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
              </div>
            </div>

            {/* Insurance */}
            <div>
              <h2 className="text-xl font-semibold mb-4" style={sectionStyle}>Insurance Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Insurance Provider</label>
                  <input type="text" name="insuranceProvider" value={profile.insuranceProvider} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Insurance Number</label>
                  <input type="text" name="insuranceNumber" value={profile.insuranceNumber} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div>
              <h2 className="text-xl font-semibold mb-4" style={sectionStyle}>Emergency Contact</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Contact Name</label>
                  <input type="text" name="emergencyContactName" value={profile.emergencyContactName} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Contact Phone</label>
                  <input type="tel" name="emergencyContactPhone" value={profile.emergencyContactPhone} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={labelStyle}>Relationship</label>
                  <input type="text" name="emergencyContactRelation" value={profile.emergencyContactRelation} onChange={handleChange}
                    placeholder="e.g., Spouse, Parent, Sibling"
                    className="w-full px-4 py-3 rounded-lg focus:outline-none" style={inputStyle} />
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-6" style={{ borderTop: '1px solid #C8DFF0' }}>
              <button type="submit" disabled={loading} className="flex-1 btn-primary disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" onClick={() => navigate('/dashboard')}
                className="px-8 py-3 rounded-lg font-semibold transition-all"
                style={{ border: '2px solid #4A6B8A', color: '#4A6B8A', background: 'transparent' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#4A6B8A'; e.currentTarget.style.color = 'white'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4A6B8A'; }}>
                Cancel
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
