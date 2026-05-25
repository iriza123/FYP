import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { patientAPI } from '../services/api';
import type { Patient, TestResult } from '../types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Patient | null>(null);
  const [recentResults, setRecentResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [profileRes, resultsRes] = await Promise.all([
          patientAPI.getProfile(user.userId),
          patientAPI.getTestResults(user.userId),
        ]);
        if (profileRes.data.success) setProfile(profileRes.data.data);
        if (resultsRes.data.success) setRecentResults(resultsRes.data.data.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Show welcome popup on every login
    setShowWelcome(true);
  }, [user]);

  const profileCompletion = profile
    ? Math.round((Object.values(profile).filter(v => v !== null && v !== '').length / Object.keys(profile).length) * 100)
    : 0;

  const stats = [
    { label: 'Total Results', value: recentResults.length, color: '#4A6B8A' },
    { label: 'Normal', value: recentResults.filter(r => r.resultStatus === 'NORMAL').length, color: '#22c55e' },
    { label: 'Abnormal', value: recentResults.filter(r => r.resultStatus !== 'NORMAL').length, color: '#f97316' },
    { label: 'Profile %', value: `${profileCompletion}%`, color: '#7A9BB5' },
  ];

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />

      {/* Main content — offset for desktop sidebar, top bar on mobile */}
      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold" style={{ color: '#2E4A5F' }}>
              Patient Overview
            </h1>
            <p className="mt-1" style={{ color: '#4A6B8A' }}>
              Welcome back, {user?.firstName}!
            </p>
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map(({ label, value, color }) => (
              <div key={label} className="rounded-xl p-4 shadow-sm"
                style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-black" style={{ color }}>{value}</span>
                </div>
                <p className="text-sm font-semibold" style={{ color: '#4A6B8A' }}>{label}</p>
              </div>
            ))}
          </div>

          {/* Profile progress */}
          <div className="rounded-xl p-4 mb-6 shadow-sm"
            style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold" style={{ color: '#2E4A5F' }}>Profile Completion</span>
              <span className="font-bold" style={{ color: '#4A6B8A' }}>{profileCompletion}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(46,74,95,0.40)' }}>
              <div className="h-full transition-all duration-700 rounded-full"
                style={{ width: `${profileCompletion}%`, background: 'linear-gradient(90deg, #4A6B8A, #2E4A5F)' }} />
            </div>
          </div>

          {/* Charts row */}
          {recentResults.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Bar chart — results by status */}
              <div className="rounded-2xl shadow-md p-4 md:p-6"
                style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
                <h2 className="text-lg font-bold mb-4" style={{ color: '#2E4A5F' }}>Results by Status</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={[
                    { name: 'Normal',   count: recentResults.filter(r => r.resultStatus === 'NORMAL').length },
                    { name: 'Abnormal', count: recentResults.filter(r => r.resultStatus === 'ABNORMAL').length },
                    { name: 'Critical', count: recentResults.filter(r => r.resultStatus === 'CRITICAL').length },
                  ]} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#C8DFF0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4A6B8A' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#4A6B8A' }} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontFamily: 'Times New Roman', fontSize: 13, borderColor: '#C8DFF0' }} />
                    <Bar dataKey="count" fill="#4A6B8A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Pie chart — result distribution */}
              <div className="rounded-2xl shadow-md p-4 md:p-6"
                style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
                <h2 className="text-lg font-bold mb-4" style={{ color: '#2E4A5F' }}>Result Distribution</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Normal',   value: recentResults.filter(r => r.resultStatus === 'NORMAL').length || 1 },
                        { name: 'Abnormal', value: recentResults.filter(r => r.resultStatus === 'ABNORMAL').length || 0 },
                        { name: 'Critical', value: recentResults.filter(r => r.resultStatus === 'CRITICAL').length || 0 },
                      ].filter(d => d.value > 0)}
                      cx="50%" cy="50%" outerRadius={70}
                      dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {['#22c55e', '#f97316', '#ef4444'].map((color, i) => (
                        <Cell key={i} fill={color} />
                      ))}
                    </Pie>
                    <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'Times New Roman' }} />
                    <Tooltip contentStyle={{ fontFamily: 'Times New Roman', fontSize: 13, borderColor: '#C8DFF0' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Results table */}
          <div className="rounded-2xl shadow-md p-4 md:p-6 mb-6"
            style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
            <h2 className="text-lg md:text-xl font-bold mb-4" style={{ color: '#2E4A5F' }}>
              Recent Laboratory Results
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr style={{ background: 'rgba(46,74,95,0.40)' }}>
                    {['TEST NAME', 'DATE', 'STATUS', 'ACTION'].map(h => (
                      <th key={h} className="text-left py-3 px-4 text-sm font-bold" style={{ color: '#2E4A5F' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={4} className="text-center py-8" style={{ color: '#4A6B8A' }}>Loading...</td></tr>
                  ) : recentResults.length === 0 ? (
                    <tr><td colSpan={4} className="text-center py-8" style={{ color: '#4A6B8A' }}>No results yet.</td></tr>
                  ) : recentResults.map(result => (
                    <tr key={result.id} style={{ borderBottom: '1px solid #C8DFF0' }}>
                      <td className="py-3 px-4 font-semibold" style={{ color: '#2E4A5F' }}>{result.testName}</td>
                      <td className="py-3 px-4" style={{ color: '#4A6B8A' }}>
                        {new Date(result.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          result.resultStatus === 'NORMAL' ? 'bg-green-100 text-green-800' :
                          result.resultStatus === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>{result.resultStatus}</span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setSelectedResult(result)}
                          className="text-sm font-bold underline hover:opacity-70 transition-opacity"
                          style={{ color: '#4A6B8A' }}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom grid — responsive */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="rounded-2xl shadow-md p-4 md:p-6"
              style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
              <h2 className="text-lg font-bold mb-3" style={{ color: '#2E4A5F' }}>Next Appointment</h2>
              <div className="rounded-lg p-4" style={{ background: 'rgba(46,74,95,0.40)' }}>
                <h3 className="font-bold mb-1" style={{ color: '#2E4A5F' }}>General Consultation</h3>
                <p style={{ color: '#4A6B8A' }}>Jan 24, 2026 • 09:00 AM</p>
              </div>
            </div>
            <div className="rounded-2xl shadow-md p-4 md:p-6"
              style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
              <h2 className="text-lg font-bold mb-3" style={{ color: '#2E4A5F' }}>Health Recommendations</h2>
              <div className="space-y-3">
                {['Hydrate before upcoming tests.', 'Maintain 12-hour fast for Glucose.'].map(tip => (
                  <div key={tip} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: '#4A6B8A' }} />
                    <p className="font-semibold" style={{ color: '#2E4A5F' }}>{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showWelcome} onClose={() => setShowWelcome(false)} title="" size="sm">
        <div className="text-center">
          <p className="mb-6 text-lg" style={{ color: '#2E4A5F' }}>
            Hello <strong>
              {user?.role === 'HEALTHCARE_PROVIDER' ? `Dr. ${user?.firstName} ${user?.lastName}` : `${user?.firstName} ${user?.lastName}`}
            </strong>,<br />
            A warm welcome to you! Let's get started!
          </p>
          <button
            onClick={() => setShowWelcome(false)}
            className="w-full py-3 rounded-xl font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}
          >
            Get Started
          </button>
        </div>
      </Modal>

      {/* ── Result detail popup ── */}
      <Modal isOpen={!!selectedResult} onClose={() => setSelectedResult(null)} title="Test Result Details" size="md">
        {selectedResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>Test Name</p>
                <p className="font-semibold" style={{ color: '#2E4A5F' }}>{selectedResult.testName}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>Status</p>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  selectedResult.resultStatus === 'NORMAL' ? 'bg-green-100 text-green-800' :
                  selectedResult.resultStatus === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                }`}>{selectedResult.resultStatus}</span>
              </div>
              <div>
                <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>Result</p>
                <p style={{ color: '#2E4A5F' }}>{selectedResult.result || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>Reference Range</p>
                <p style={{ color: '#2E4A5F' }}>{selectedResult.referenceRange || '—'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>Interpretation</p>
                <p style={{ color: '#2E4A5F' }}>{selectedResult.interpretation || 'No interpretation provided.'}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>Date</p>
                <p style={{ color: '#2E4A5F' }}>{new Date(selectedResult.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
              </div>
            </div>
            <div className="flex gap-3 pt-4" style={{ borderTop: '1px solid #C8DFF0' }}>
              <button
                onClick={() => setSelectedResult(null)}
                className="flex-1 py-2 rounded-lg font-semibold"
                style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}
              >
                Close
              </button>
              {selectedResult.fileName && (
                <button
                  className="flex-1 py-2 rounded-lg font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}
                >
                  📄 Download PDF
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
