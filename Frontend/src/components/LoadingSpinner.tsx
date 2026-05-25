// ── Reusable loading spinner ─────────────────────────────────────────────────
interface Props {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export default function LoadingSpinner({ size = 'md', label }: Props) {
  const dim = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8';
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${dim} rounded-full border-4 border-t-transparent animate-spin`}
        style={{ borderColor: '#C8DFF0', borderTopColor: '#2E4A5F' }}
        role="status"
        aria-label="Loading"
      />
      {label && <p className="text-sm" style={{ color: '#4A6B8A' }}>{label}</p>}
    </div>
  );
}
