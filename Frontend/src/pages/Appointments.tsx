import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

interface Appointment {
  id: number;
  date: string;
  time: string;
  testType: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  location: string;
  notes?: string;
}

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showBooking, setShowBooking] = useState(false);
  const [showCancel, setShowCancel] = useState<Appointment | null>(null);
  const [bookingForm, setBookingForm] = useState({ testType: 'Blood Test', date: '', time: '09:00 AM', notes: '' });

  useEffect(() => {
    setAppointments([
      { id: 1, date: '2026-02-20', time: '09:00 AM', testType: 'Blood Test', status: 'SCHEDULED', location: 'Lab Room 101', notes: 'Fasting required - 8 hours' },
      { id: 2, date: '2024-02-15', time: '02:30 PM', testType: 'X-Ray', status: 'COMPLETED', location: 'Radiology Department' },
    ]);
  }, []);

  const statusColor = (s: string) =>
    s === 'SCHEDULED' ? 'bg-blue-100 text-blue-800' :
    s === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.date) { toast.error('Please select a date'); return; }
    const newApt: Appointment = {
      id: Date.now(), date: bookingForm.date, time: bookingForm.time,
      testType: bookingForm.testType, status: 'SCHEDULED',
      location: 'Lab Room 101', notes: bookingForm.notes,
    };
    setAppointments(prev => [newApt, ...prev]);
    setShowBooking(false);
    setBookingForm({ testType: 'Blood Test', date: '', time: '09:00 AM', notes: '' });
    toast.success('Appointment booked successfully!');
  };

  const handleCancel = () => {
    if (!showCancel) return;
    setAppointments(prev => prev.map(a => a.id === showCancel.id ? { ...a, status: 'CANCELLED' as const } : a));
    setShowCancel(null);
    toast.success('Appointment cancelled.');
  };

  const upcoming = appointments.filter(a => a.status === 'SCHEDULED');
  const past = appointments.filter(a => a.status !== 'SCHEDULED');

  const AppointmentCard = ({ apt }: { apt: Appointment }) => (
    <div className="rounded-xl p-4 shadow-sm" style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <h3 className="font-bold" style={{ color: '#2E4A5F' }}>{apt.testType}</h3>
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor(apt.status)}`}>{apt.status}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm" style={{ color: '#4A6B8A' }}>
            <span>📅 {new Date(apt.date).toLocaleDateString()}</span>
            <span>🕐 {apt.time}</span>
            <span className="col-span-2">📍 {apt.location}</span>
          </div>
          {apt.notes && (
            <div className="mt-2 p-2 rounded-lg text-sm" style={{ background: '#FFF9C4', color: '#856404' }}>
              ⚠️ {apt.notes}
            </div>
          )}
        </div>
        {apt.status === 'SCHEDULED' && (
          <button
            onClick={() => setShowCancel(apt)}
            className="self-start px-3 py-1.5 rounded-lg text-sm font-semibold transition-all"
            style={{ background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5' }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />

      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold" style={{ color: '#2E4A5F' }}>Appointments</h1>
              <p className="mt-1" style={{ color: '#4A6B8A' }}>Manage your lab test appointments</p>
            </div>
            <button
              onClick={() => setShowBooking(true)}
              className="px-5 py-2.5 rounded-xl font-bold text-white text-sm transition-all hover:shadow-lg"
              style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}
            >
              + Book Appointment
            </button>
          </div>

          {/* Upcoming */}
          <div className="rounded-2xl shadow-md p-4 md:p-6 mb-6"
            style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
            <h2 className="text-lg font-bold mb-4" style={{ color: '#2E4A5F' }}>
              Upcoming ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <p className="text-center py-6" style={{ color: '#7A9BB5' }}>No upcoming appointments.</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map(apt => <AppointmentCard key={apt.id} apt={apt} />)}
              </div>
            )}
          </div>

          {/* Past */}
          <div className="rounded-2xl shadow-md p-4 md:p-6"
            style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
            <h2 className="text-lg font-bold mb-4" style={{ color: '#2E4A5F' }}>
              Past Appointments ({past.length})
            </h2>
            {past.length === 0 ? (
              <p className="text-center py-6" style={{ color: '#7A9BB5' }}>No past appointments.</p>
            ) : (
              <div className="space-y-3 opacity-75">
                {past.map(apt => <AppointmentCard key={apt.id} apt={apt} />)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Book Appointment Modal ── */}
      <Modal isOpen={showBooking} onClose={() => setShowBooking(false)} title="Book New Appointment" size="md">
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Test Type</label>
            <select className="w-full px-4 py-3 rounded-lg focus:outline-none"
              style={{ border: '2px solid #7A9BB5' }}
              value={bookingForm.testType}
              onChange={e => setBookingForm({ ...bookingForm, testType: e.target.value })}>
              {['Blood Test', 'Urine Test', 'X-Ray', 'CT Scan', 'MRI', 'ECG'].map(t => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Date</label>
              <input type="date" className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{ border: '2px solid #7A9BB5' }}
                min={new Date().toISOString().split('T')[0]}
                value={bookingForm.date}
                onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Time</label>
              <select className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{ border: '2px solid #7A9BB5' }}
                value={bookingForm.time}
                onChange={e => setBookingForm({ ...bookingForm, time: e.target.value })}>
                {['08:00 AM','09:00 AM','10:00 AM','11:00 AM','02:00 PM','03:00 PM','04:00 PM'].map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5" style={{ color: '#2E4A5F' }}>Notes (optional)</label>
            <textarea rows={3} className="w-full px-4 py-3 rounded-lg focus:outline-none"
              style={{ border: '2px solid #7A9BB5' }}
              placeholder="Any special requirements..."
              value={bookingForm.notes}
              onChange={e => setBookingForm({ ...bookingForm, notes: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowBooking(false)}
              className="flex-1 py-3 rounded-xl font-semibold"
              style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
              Cancel
            </button>
            <button type="submit"
              className="flex-1 py-3 rounded-xl font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Cancel Confirmation Modal ── */}
      <Modal isOpen={!!showCancel} onClose={() => setShowCancel(null)} title="Cancel Appointment" size="sm">
        <div className="text-center">
          <p className="mb-2" style={{ color: '#2E4A5F' }}>
            Are you sure you want to cancel your <strong>{showCancel?.testType}</strong> appointment?
          </p>
          <p className="text-sm mb-6" style={{ color: '#7A9BB5' }}>
            {showCancel && new Date(showCancel.date).toLocaleDateString()} at {showCancel?.time}
          </p>
          <div className="flex gap-3">
            <button onClick={() => setShowCancel(null)}
              className="flex-1 py-2.5 rounded-xl font-semibold"
              style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
              Keep It
            </button>
            <button onClick={handleCancel}
              className="flex-1 py-2.5 rounded-xl font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #ef4444, #b91c1c)' }}>
              Yes, Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
