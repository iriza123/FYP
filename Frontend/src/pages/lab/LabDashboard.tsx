import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import { labAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { TestOrder } from '../../types';
import toast from 'react-hot-toast';

export default function LabDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<TestOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState<TestOrder | null>(null);
  const [showUpload, setShowUpload] = useState<TestOrder | null>(null);
  const [uploadForm, setUploadForm] = useState({
    testName: '', result: '', interpretation: '',
    referenceRange: '', unit: '', resultStatus: 'NORMAL',
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user?.userId) loadOrders();
  }, [user]);

  const loadOrders = async () => {
    try {
      const res = await labAPI.getTechnicianOrders(user!.userId);
      if (res.data.success) setOrders(res.data.data);
    } catch {
      // Mock data when backend not available
      setOrders([
        { id: 1, orderNumber: 'ORD001', patientName: 'Alice Mugisha', testType: 'BLOOD_TEST', status: 'PENDING', priority: 'NORMAL', createdAt: new Date().toISOString() } as any,
        { id: 2, orderNumber: 'ORD002', patientName: 'Bob Nkurunziza', testType: 'URINE_TEST', status: 'IN_PROGRESS', priority: 'URGENT', createdAt: new Date().toISOString() } as any,
        { id: 3, orderNumber: 'ORD003', patientName: 'Carol Uwimana', testType: 'X_RAY', status: 'COMPLETED', priority: 'NORMAL', createdAt: new Date().toISOString() } as any,
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: number, status: string) => {
    try {
      await labAPI.updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success('Order status updated');
      setSelectedOrder(null);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleUploadResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showUpload) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('data', JSON.stringify(uploadForm));
      await labAPI.uploadTestResult(showUpload.id, formData);
      toast.success('Result uploaded successfully');
      setShowUpload(null);
      setUploadForm({ testName: '', result: '', interpretation: '', referenceRange: '', unit: '', resultStatus: 'NORMAL' });
      loadOrders();
    } catch {
      toast.error('Failed to upload result');
    } finally {
      setUploading(false);
    }
  };

  const filtered = orders.filter(o => statusFilter === 'ALL' || o.status === statusFilter);

  const stats = [
    { label: 'Total Orders', value: orders.length, color: '#2E4A5F' },
    { label: 'Pending', value: orders.filter(o => o.status === 'PENDING').length, color: '#f97316' },
    { label: 'In Progress', value: orders.filter(o => o.status === 'IN_PROGRESS').length, color: '#4A6B8A' },
    { label: 'Completed', value: orders.filter(o => o.status === 'COMPLETED').length, color: '#22c55e' },
  ];

  const statusColor = (s: string) => {
    switch (s) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const priorityColor = (p: string) =>
    p === 'URGENT' || p === 'STAT' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-700';

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />

      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold" style={{ color: '#2E4A5F' }}>Lab Technician Dashboard</h1>
            <p className="mt-1" style={{ color: '#4A6B8A' }}>Welcome, {user?.firstName}. Manage your test orders and upload results.</p>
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

          {/* Filter */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className="px-4 py-2 rounded-lg text-sm font-bold transition-all"
                style={statusFilter === s
                  ? { background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)', color: 'white' }
                  : { background: 'rgba(30,50,75,0.45)', color: '#2E4A5F', border: '1px solid #C8DFF0' }}>
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Orders table */}
          <div className="rounded-2xl shadow-md overflow-hidden"
            style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr style={{ background: 'rgba(46,74,95,0.40)' }}>
                    {['Order #', 'Patient', 'Test Type', 'Priority', 'Status', 'Date', 'Actions'].map(h => (
                      <th key={h} className="text-left py-3 px-4 text-sm font-bold" style={{ color: '#2E4A5F' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7} className="text-center py-8" style={{ color: '#7A9BB5' }}>Loading orders...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-8" style={{ color: '#7A9BB5' }}>No orders found.</td></tr>
                  ) : filtered.map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #C8DFF0' }}>
                      <td className="py-3 px-4 font-semibold" style={{ color: '#2E4A5F' }}>{(order as any).orderNumber}</td>
                      <td className="py-3 px-4 text-sm" style={{ color: '#4A6B8A' }}>{(order as any).patientName}</td>
                      <td className="py-3 px-4 text-sm" style={{ color: '#4A6B8A' }}>{(order as any).testType?.replace('_', ' ')}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${priorityColor((order as any).priority)}`}>
                          {(order as any).priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${statusColor(order.status)}`}>
                          {order.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs" style={{ color: '#7A9BB5' }}>
                        {new Date((order as any).createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button onClick={() => setSelectedOrder(order)}
                            className="text-xs px-3 py-1 rounded-lg font-semibold"
                            style={{ background: 'rgba(46,74,95,0.40)', color: '#2E4A5F' }}>
                            View
                          </button>
                          {order.status !== 'COMPLETED' && (
                            <button onClick={() => setShowUpload(order)}
                              className="text-xs px-3 py-1 rounded-lg font-semibold text-white"
                              style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
                              Upload Result
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Order detail popup */}
      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Test Order Details" size="md">
        {selectedOrder && (
          <div className="space-y-3">
            {[
              { label: 'Order Number', value: (selectedOrder as any).orderNumber },
              { label: 'Patient', value: (selectedOrder as any).patientName },
              { label: 'Test Type', value: (selectedOrder as any).testType?.replace('_', ' ') },
              { label: 'Priority', value: (selectedOrder as any).priority },
              { label: 'Status', value: selectedOrder.status?.replace('_', ' ') },
              { label: 'Notes', value: (selectedOrder as any).notes || 'None' },
              { label: 'Scheduled', value: (selectedOrder as any).scheduledDate ? new Date((selectedOrder as any).scheduledDate).toLocaleDateString() : 'Not set' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-2" style={{ borderBottom: '1px solid #C8DFF0' }}>
                <span className="font-bold text-sm" style={{ color: '#7A9BB5' }}>{label}</span>
                <span className="text-sm font-semibold" style={{ color: '#2E4A5F' }}>{value}</span>
              </div>
            ))}
            <div className="flex gap-3 pt-3">
              {selectedOrder.status === 'PENDING' && (
                <button onClick={() => handleUpdateStatus(selectedOrder.id, 'IN_PROGRESS')}
                  className="flex-1 py-2.5 rounded-xl font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
                  Start Processing
                </button>
              )}
              <button onClick={() => setSelectedOrder(null)}
                className="flex-1 py-2.5 rounded-xl font-semibold"
                style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Upload result popup */}
      <Modal isOpen={!!showUpload} onClose={() => setShowUpload(null)} title="Upload Test Result" size="md">
        {showUpload && (
          <form onSubmit={handleUploadResult} className="space-y-4">
            <p className="text-sm font-semibold" style={{ color: '#4A6B8A' }}>
              Order: {(showUpload as any).orderNumber} — {(showUpload as any).patientName}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Test Name</label>
                <input type="text" required className="w-full px-4 py-3 rounded-lg focus:outline-none"
                  style={{ border: '2px solid #7A9BB5' }}
                  value={uploadForm.testName} onChange={e => setUploadForm({ ...uploadForm, testName: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Result</label>
                <input type="text" required className="w-full px-4 py-3 rounded-lg focus:outline-none"
                  style={{ border: '2px solid #7A9BB5' }}
                  value={uploadForm.result} onChange={e => setUploadForm({ ...uploadForm, result: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Reference Range</label>
                <input type="text" className="w-full px-4 py-3 rounded-lg focus:outline-none"
                  style={{ border: '2px solid #7A9BB5' }}
                  value={uploadForm.referenceRange} onChange={e => setUploadForm({ ...uploadForm, referenceRange: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Unit</label>
                <input type="text" className="w-full px-4 py-3 rounded-lg focus:outline-none"
                  style={{ border: '2px solid #7A9BB5' }}
                  value={uploadForm.unit} onChange={e => setUploadForm({ ...uploadForm, unit: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Result Status</label>
              <select className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{ border: '2px solid #7A9BB5' }}
                value={uploadForm.resultStatus} onChange={e => setUploadForm({ ...uploadForm, resultStatus: e.target.value })}>
                <option value="NORMAL">Normal</option>
                <option value="ABNORMAL">Abnormal</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Interpretation</label>
              <textarea rows={3} className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{ border: '2px solid #7A9BB5' }}
                value={uploadForm.interpretation} onChange={e => setUploadForm({ ...uploadForm, interpretation: e.target.value })} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowUpload(null)}
                className="flex-1 py-3 rounded-xl font-semibold"
                style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
                Cancel
              </button>
              <button type="submit" disabled={uploading}
                className="flex-1 py-3 rounded-xl font-bold text-white disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
                {uploading ? 'Uploading...' : 'Upload Result'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
