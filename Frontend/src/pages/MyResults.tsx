import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { patientAPI } from '../services/api';
import type { TestResult } from '../types';

export default function MyResults() {
  const { user } = useAuth();
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'normal' | 'abnormal'>('all');
  const [search, setSearch] = useState('');
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (!user) return;
      try {
        const response = await patientAPI.getTestResults(user.userId);
        if (response.data.success) setResults(response.data.data);
      } catch (error) {
        console.error('Error fetching results:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [user]);

  const filteredResults = results.filter(result => {
    const matchesFilter =
      filter === 'all' ? true :
      filter === 'normal' ? result.resultStatus === 'NORMAL' :
      result.resultStatus !== 'NORMAL';
    const matchesSearch = result.testName?.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />

      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold mb-6" style={{ color: '#2E4A5F' }}>My Test Results</h1>

          {/* Search + Filter bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Live search */}
            <input
              type="text"
              placeholder="🔍 Search by test name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-lg focus:outline-none"
              style={{ border: '2px solid #C8DFF0', background: 'rgba(30,50,75,0.45)' }}
            />
            {/* Filter buttons */}
            <div className="flex gap-2">
              {(['all', 'normal', 'abnormal'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className="px-4 py-2 rounded-lg font-bold text-sm transition-all"
                  style={filter === f
                    ? { background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)', color: 'white' }
                    : { background: 'rgba(30,50,75,0.45)', color: '#2E4A5F', border: '1px solid #C8DFF0' }}>
                  {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Results count */}
          <p className="mb-4 text-sm" style={{ color: '#7A9BB5' }}>
            Showing {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
          </p>

          {/* Results grid */}
          <div className="grid gap-4">
            {loading ? (
              <div className="rounded-xl p-8 text-center" style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
                <div className="w-8 h-8 rounded-full border-4 border-t-transparent animate-spin mx-auto mb-3"
                  style={{ borderColor: '#C8DFF0', borderTopColor: '#2E4A5F' }} />
                <p style={{ color: '#4A6B8A' }}>Loading results...</p>
              </div>
            ) : filteredResults.length === 0 ? (
              <div className="rounded-xl p-8 text-center" style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
                <p className="text-4xl mb-3 font-bold" style={{ color: '#7A9BB5' }}>No results found.</p>
              </div>
            ) : filteredResults.map(result => (
              <div key={result.id}
                className="rounded-xl p-4 md:p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
                style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}
                onClick={() => setSelectedResult(result)}
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap mb-2">
                      <h3 className="text-lg font-bold" style={{ color: '#2E4A5F' }}>{result.testName}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        result.resultStatus === 'NORMAL' ? 'bg-green-100 text-green-800' :
                        result.resultStatus === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>{result.resultStatus}</span>
                    </div>
                    <p className="text-sm" style={{ color: '#7A9BB5' }}>
                      {new Date(result.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                    </p>
                    {result.result && (
                      <p className="mt-2 text-sm" style={{ color: '#4A6B8A' }}>
                        <strong>Result:</strong> {result.result}
                        {result.referenceRange && <span className="ml-3"><strong>Ref:</strong> {result.referenceRange}</span>}
                      </p>
                    )}
                  </div>
                  <button
                    className="self-start px-4 py-2 rounded-lg text-sm font-bold transition-all"
                    style={{ background: 'rgba(46,74,95,0.40)', color: '#2E4A5F' }}
                    onClick={e => { e.stopPropagation(); setSelectedResult(result); }}
                  >
                    View →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Result detail popup */}
      <Modal isOpen={!!selectedResult} onClose={() => setSelectedResult(null)} title="Test Result Details" size="md">
        {selectedResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Test Name', value: selectedResult.testName },
                { label: 'Result', value: selectedResult.result || '—' },
                { label: 'Reference Range', value: selectedResult.referenceRange || '—' },
                { label: 'Date', value: new Date(selectedResult.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' }) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>{label}</p>
                  <p className="font-semibold" style={{ color: '#2E4A5F' }}>{value}</p>
                </div>
              ))}
              <div className="sm:col-span-2">
                <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>Status</p>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  selectedResult.resultStatus === 'NORMAL' ? 'bg-green-100 text-green-800' :
                  selectedResult.resultStatus === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                }`}>{selectedResult.resultStatus}</span>
              </div>
              {selectedResult.interpretation && (
                <div className="sm:col-span-2">
                  <p className="text-xs font-bold uppercase mb-1" style={{ color: '#7A9BB5' }}>Interpretation</p>
                  <p style={{ color: '#2E4A5F' }}>{selectedResult.interpretation}</p>
                </div>
              )}
            </div>
            <div className="flex gap-3 pt-4" style={{ borderTop: '1px solid #C8DFF0' }}>
              <button onClick={() => setSelectedResult(null)}
                className="flex-1 py-2 rounded-lg font-semibold"
                style={{ background: 'rgba(30,50,75,0.35)', color: '#4A6B8A', border: '1px solid #C8DFF0' }}>
                Close
              </button>
              {selectedResult.fileName && (
                <button className="flex-1 py-2 rounded-lg font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>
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
