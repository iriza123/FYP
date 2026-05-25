// ── Generic pagination component ─────────────────────────────────────────────
interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1.5 rounded-lg text-sm font-semibold disabled:opacity-40 transition-all"
        style={{ background: '#C8DFF0', color: '#2E4A5F' }}
      >
        ← Prev
      </button>

      {pages.map(p => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className="w-9 h-9 rounded-lg text-sm font-bold transition-all"
          style={p === currentPage
            ? { background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)', color: 'white' }
            : { background: 'rgba(255,255,255,0.7)', color: '#2E4A5F', border: '1px solid #C8DFF0' }}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 rounded-lg text-sm font-semibold disabled:opacity-40 transition-all"
        style={{ background: '#C8DFF0', color: '#2E4A5F' }}
      >
        Next →
      </button>
    </div>
  );
}
