// ── Password strength indicator ──────────────────────────────────────────────
interface Props { password: string }

function getStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score, label: 'Weak',   color: '#ef4444' };
  if (score <= 2) return { score, label: 'Fair',   color: '#f97316' };
  if (score <= 3) return { score, label: 'Good',   color: '#eab308' };
  if (score <= 4) return { score, label: 'Strong', color: '#22c55e' };
  return              { score, label: 'Very Strong', color: '#16a34a' };
}

export default function PasswordStrength({ password }: Props) {
  if (!password) return null;
  const { score, label, color } = getStrength(password);

  return (
    <div className="mt-2">
      {/* 5-segment bar */}
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-full transition-all duration-300"
            style={{ background: i <= score ? color : '#C8DFF0' }}
          />
        ))}
      </div>
      <p className="text-xs font-semibold" style={{ color }}>
        Password strength: {label}
      </p>
      <ul className="text-xs mt-1 space-y-0.5" style={{ color: '#7A9BB5' }}>
        {password.length < 8    && <li>• At least 8 characters</li>}
        {!/[A-Z]/.test(password) && <li>• At least one uppercase letter</li>}
        {!/[0-9]/.test(password) && <li>• At least one number</li>}
        {!/[^A-Za-z0-9]/.test(password) && <li>• At least one special character</li>}
      </ul>
    </div>
  );
}
