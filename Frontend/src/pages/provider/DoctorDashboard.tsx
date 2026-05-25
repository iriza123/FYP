import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import { adminAPI, labAPI, patientAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

interface Patient {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  patientNumber?: string;
  phoneNumber?: string;
}

interface TestResult {
  id: number;
  testName: string;
  result: string;
  resultStatus: string;
  orderNumber: string;
  createdAt: string;
  interpretation?: string;
  referenceRange?: string;
  isApproved?: boolean;
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientResults, setPatientResults] = useState<TestResult[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [showOrderTest, setShowOrderTest] = useState<Patient | null>(null);
  const [showResult, setShowResult] = useState<TestResult | null>(null);
  const [orderForm, setOrderForm] = useState({ testType: 'BLOOD_TEST', priority: 'NORMAL', notes: '', scheduledDate: '' });
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const res = await adminAPI.getAllPatients();
      if (res.data.success) {
        setPatients(res.data.data.map((p: any) => ({
          id: p.id,
          firstName: p.firstName || p.user?.firstName,
          lastName: p.lastName || p.user?.lastName,
          email: p.email || p.user?.email,
          patientNumber: p.patientNumber,
          phoneNumber: p.phoneNumber || p.user?.phoneNumber,
        })));
      }
    } catch {
      setPatients([
        { id: 1, firstName: 'Alice', lastName: 'Mugisha', email: 'alice@example.com', patientNumber: 'PAT001', phoneNumber: '+250788001001' },
        { id: 2, firstName: 'Bob', lastName: 'Nkurunziza', email: 'bob@example.com', patientNumber: 'PAT002', phoneNumber: '+250788002002' },
        { id: 3, firstName: 'Carol', lastName: 'Uwimana', email: 'carol@example.com', patientNumber: 'PAT003', phoneNumber: '+250788003003' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadPatientResults = async (patientId: number) => {
    setLoadingResults(true);
    try {
      const res = await patientAPI.getTestResults(patientId);
      if (res.data.success) setPatientResults(res.data.data);
    } catch {
      setPatientResults([]);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleViewPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    loadPatientResults(patient.id);
  };

  const handleOrderTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showOrderTest) return;
    setOrdering(true);
    try {
      await labAPI.createTestOrder({
        patientId: showOrderTest.id,
        testType: orderForm.testType,
        priority: orderForm.priority,
        notes: orderForm.notes,
        scheduledDate: orderForm.scheduledDate || undefined,
      });
      toast.success(`Test ordered for ${showOrderTest.firstName} ${showOrderTest.lastName}`);
      setShowOrderTest(null);
      setOrderForm({ testType: 'BLOOD_TEST', priority: 'NORMAL', notes: '', scheduledDate: '' });
    } catch {
      toast.error('Failed to order test');
    } finally {
      setOrdering(false);
    }
  };

  const handleApproveResult = async (resultId: number) => {
    try {
      await labAPI.approveTestResult(resultId, user!.userId);
      setPatientResults(prev => prev.map(r => r.id === resultId ? { ...r, isApproved: true } : r));
      toast.success('Result approved and patient notified');
      setShowResult(null);
    } catch {
      toast.error('Failed to approve result');
    }
  };

  const filteredPatients = patients.filter(p =>
    `${p.firstName} ${p.lastName} ${p.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    { label: 'Total Patients', value: patients.length, color: '#2E4A5F' },
    { label: 'Active Cases', value: Math.floor(patients.length * 0.6), color: '#4A6B8A' },
    { label: 'Pending Reviews', value: Math.floor(patients.length * 0.3), color: '#f97316' },
    { label: 'Approved Today', value: Math.floor(patients.length * 0.1), color: '#22c55e' },
  ];

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />

      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold" style={{ color: '#2E4A5F' }}>
              Doctor Dashboard
            </h1>
            <p className="mt-1" style={{ color: '#4A6B8A' }}>
              Welcome, Dr. {user?.firstName} {user?.lastName}. Manage your patients and review results.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map(({ label, value, color }) => (
              <div key={label} className="rounded-xl p-4 shadow-sm"
                style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
                <p className="text-3xl font-black mb-1" style={{ color }}>{value}</p>
                <p className="text-sm font-semibold" style={{ color: '#4A6B8A' }}>{label}</p>
              </div>
            ))}
          </div>

          {/* Patient list */}
          <div className="rounded-2xl shadow-md p-4 md:p-6"
            style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
              <h2 className="text-lg font-bold" style={{ color: '#2E4A5F' }}>My Patients</h2>
              <input type="text" placeholder="Search patients..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="px-4 py-2 rounded-lg focus:outline-none text-sm"
                style={{ border: '2px solid #C8DFF0', background: 'rgba(30,50,75,0.45)', minWidth: '220px' }} />
            </div>

            {loading ? (
              <p className="text-center py-8" style={{ color: '#7A9BB5' }}>Loading patients...</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPatients.map(patient => (
                  <div key={patient.id} className="rounded-xl p-4 shadow-sm hover:shadow-md transition-all"
                    style={{ background: 'rgba(30,50,75,0.35)', border: '1px solid #C8DFF0' }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-bold" style={{ color: '#2E4A5F' }}>{patient.firstName} {patient.lastName}</p>
                        <p className="text-xs mt-0.5" style={{ color: '#7A9BB5' }}>{patient.patientNumber || patient.email}</p>
                        <p className="text-xs" style={{ color: '#7A9BB5' }}>{patient.phoneNumber}</p>
                      </div>
                      <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm"
                        style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
                        {patient.firstName[0]}{patient.lastName[0]}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleViewPatient(patient)}
                        className="flex-1 py-1.5 rounded-lg text-xs font-bold"
                        style={{ background: 'rgba(46,74,95,0.40)', color: '#2E4A5F' }}>
                        View Results
                      </button>
                      <button onClick={() => setShowOrderTest(patient)}
                        className="flex-1 py-1.5 rounded-lg text-xs font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
                        Order Test
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Patient results popup */}
      <Modal isOpen={!!selectedPatient} onClose={() => { setSelectedPatient(null); setPatientResults([]); }}
        title={selectedPatient ? `Results — ${selectedPatient.firstName} ${selectedPatient.lastName}` : ''} size="lg">
        {selectedPatient && (
          <div>
            {loadingResults ? (
              <p className="text-center py-6" style={{ color: '#7A9BB5' }}>Loading results...</p>
            ) : patientResults.length === 0 ? (
              <p className="text-center py-6" style={{ color: '#7A9BB5' }}>No results available for this patient.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {patientResults.map(result => (
                  <div key={result.id} className="rounded-xl p-4 cursor-pointer hover:shadow-md transition-all"
                    style={{ background: 'rgba(30,50,75,0.35)', border: '1px solid #C8DFF0' }}
                    onClick={() => setShowResult(result)}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold" style={{ color: '#2E4A5F' }}>{result.testName}</p>
                        <p className="text-xs mt-0.5" style={{ color: '#7A9BB5' }}>
                          {result.orderNumber} — {new Date(result.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          result.resultStatus === 'NORMAL' ? 'bg-green-100 text-green-800' :
                          result.resultStatus === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>{result.resultStatus}</span>
                        {result.isApproved && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-blue-100 text-blue-800">Approved</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowOrderTest(selectedPatient)}
                className="flex-1 py-2.5 rounded-xl font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
                Order New Test
              </button>
              <button onClick={() => { setSelectedPatient(null); setPatientResults([]); }}
                className="flex-1 py-2.5 rounded-xl font-semibold"
                style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Result detail + approve popup */}
      <Modal isOpen={!!showResult} onClose={() => setShowResult(null)} title="Result Details" size="md">
        {showResult && (
          <div className="space-y-3">
            {[
              { label: 'Test Name', value: showResult.testName },
              { label: 'Result', value: showResult.result },
              { label: 'Reference Range', value: showResult.referenceRange || '—' },
              { label: 'Status', value: showResult.resultStatus },
              { label: 'Interpretation', value: showResult.interpretation || 'None' },
              { label: 'Date', value: new Date(showResult.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' }) },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-2" style={{ borderBottom: '1px solid #C8DFF0' }}>
                <span className="font-bold text-sm" style={{ color: '#7A9BB5' }}>{label}</span>
                <span className="text-sm font-semibold" style={{ color: '#2E4A5F' }}>{value}</span>
              </div>
            ))}
            <div className="flex gap-3 pt-3">
              {!showResult.isApproved && (
                <button onClick={() => handleApproveResult(showResult.id)}
                  className="flex-1 py-2.5 rounded-xl font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #22c55e, #15803d)' }}>
                  Approve & Notify Patient
                </button>
              )}
              <button onClick={() => setShowResult(null)}
                className="flex-1 py-2.5 rounded-xl font-semibold"
                style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Order test popup */}
      <Modal isOpen={!!showOrderTest} onClose={() => setShowOrderTest(null)} title="Order Test" size="md">
        {showOrderTest && (
          <form onSubmit={handleOrderTest} className="space-y-4">
            <p className="text-sm font-semibold" style={{ color: '#4A6B8A' }}>
              Patient: {showOrderTest.firstName} {showOrderTest.lastName}
            </p>
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Test Type</label>
              <select className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{ border: '2px solid #7A9BB5' }}
                value={orderForm.testType} onChange={e => setOrderForm({ ...orderForm, testType: e.target.value })}>
                <option value="BLOOD_TEST">Blood Test</option>
                <option value="URINE_TEST">Urine Test</option>
                <option value="X_RAY">X-Ray</option>
                <option value="CT_SCAN">CT Scan</option>
                <option value="MRI">MRI</option>
                <option value="ECG">ECG</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Priority</label>
                <select className="w-full px-4 py-3 rounded-lg focus:outline-none"
                  style={{ border: '2px solid #7A9BB5' }}
                  value={orderForm.priority} onChange={e => setOrderForm({ ...orderForm, priority: e.target.value })}>
                  <option value="NORMAL">Normal</option>
                  <option value="URGENT">Urgent</option>
                  <option value="STAT">STAT</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Scheduled Date</label>
                <input type="date" className="w-full px-4 py-3 rounded-lg focus:outline-none"
                  style={{ border: '2px solid #7A9BB5' }}
                  min={new Date().toISOString().split('T')[0]}
                  value={orderForm.scheduledDate} onChange={e => setOrderForm({ ...orderForm, scheduledDate: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Clinical Notes</label>
              <textarea rows={3} className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{ border: '2px solid #7A9BB5' }}
                placeholder="Reason for test, relevant history..."
                value={orderForm.notes} onChange={e => setOrderForm({ ...orderForm, notes: e.target.value })} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowOrderTest(null)}
                className="flex-1 py-3 rounded-xl font-semibold"
                style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
                Cancel
              </button>
              <button type="submit" disabled={ordering}
                className="flex-1 py-3 rounded-xl font-bold text-white disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
                {ordering ? 'Ordering...' : 'Place Order'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
