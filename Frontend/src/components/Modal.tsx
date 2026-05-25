import { useEffect, ReactNode } from 'react';

// ── Reusable Modal/Popup component ───────────────────────────────────────────
interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export default function Modal({ isOpen, onClose, title, children, size = 'md' }: Props) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const widthClass = size === 'sm' ? 'max-w-sm' : size === 'lg' ? 'max-w-2xl' : 'max-w-lg';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className={`w-full ${widthClass} rounded-2xl shadow-2xl animate-fade-in`}
        style={{ background: 'white', border: '1px solid #C8DFF0' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header — only shown when title is provided */}
        {title && (
          <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: '#C8DFF0' }}>
            <h2 className="text-xl font-bold" style={{ color: '#2E4A5F' }}>{title}</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-lg font-bold transition-all hover:scale-110"
              style={{ background: '#F0F6FA', color: '#4A6B8A' }}
            >
              ×
            </button>
          </div>
        )}
        {/* Close button when no title */}
        {!title && (
          <div className="flex justify-end p-4 pb-0">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-lg font-bold transition-all hover:scale-110"
              style={{ background: '#F0F6FA', color: '#4A6B8A' }}
            >
              ×
            </button>
          </div>
        )}
        {/* Body */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
