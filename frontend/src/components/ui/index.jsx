import { TrendingUp, TrendingDown, X } from 'lucide-react';
import { useEffect } from 'react';

// ── MetricCard ──────────────────────────────────────────────────────
export function MetricCard({ title, value, subtitle, trend, icon: Icon, iconBg = 'bg-primary/10 text-primary', loading }) {
  return (
    <div className="card p-5 hover:shadow-card-hover transition-shadow duration-200">
      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-border rounded w-1/2" />
          <div className="h-8 bg-border rounded w-3/4" />
          <div className="h-3 bg-border rounded w-1/3" />
        </div>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{title}</p>
            <p className="font-metric text-2xl sm:text-3xl font-bold text-text-primary mt-1.5 leading-none">{value}</p>
            {subtitle && (
              <p className={`text-xs mt-2 flex items-center gap-1 ${trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-text-secondary'}`}>
                {trend === 'up' && <TrendingUp size={12} />}
                {trend === 'down' && <TrendingDown size={12} />}
                {subtitle}
              </p>
            )}
          </div>
          {Icon && (
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon size={20} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── StatusBadge ─────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    new:           { label: 'New',           cls: 'bg-primary/10 text-primary border-primary/20' },
    contacted:     { label: 'Contacted',     cls: 'bg-warning/10 text-warning border-warning/20' },
    qualified:     { label: 'Qualified',     cls: 'bg-success/10 text-success border-success/20' },
    unqualified:   { label: 'Unqualified',   cls: 'bg-danger/10 text-danger border-danger/20' },
    converted:     { label: 'Converted',     cls: 'bg-purple-100 text-purple-600 border-purple-200' },
    active:        { label: 'Active',        cls: 'bg-success/10 text-success border-success/20' },
    onboarding:    { label: 'Onboarding',    cls: 'bg-warning/10 text-warning border-warning/20' },
    at_risk:       { label: 'At Risk',       cls: 'bg-danger/10 text-danger border-danger/20' },
    churned:       { label: 'Churned',       cls: 'bg-border text-text-secondary border-border' },
    planned:       { label: 'Planned',       cls: 'bg-primary/10 text-primary border-primary/20' },
    completed:     { label: 'Completed',     cls: 'bg-success/10 text-success border-success/20' },
    cancelled:     { label: 'Cancelled',     cls: 'bg-border text-text-secondary border-border' },
    prospecting:   { label: 'Prospecting',   cls: 'bg-border text-text-secondary border-border' },
    qualification: { label: 'Qualification', cls: 'bg-primary/10 text-primary border-primary/20' },
    proposal:      { label: 'Proposal',      cls: 'bg-warning/10 text-warning border-warning/20' },
    negotiation:   { label: 'Negotiation',   cls: 'bg-orange-50 text-orange-600 border-orange-200' },
    closed_won:    { label: 'Won',           cls: 'bg-success/10 text-success border-success/20' },
    closed_lost:   { label: 'Lost',          cls: 'bg-danger/10 text-danger border-danger/20' },
    low:           { label: 'Low',           cls: 'bg-border text-text-secondary border-border' },
    medium:        { label: 'Medium',        cls: 'bg-warning/10 text-warning border-warning/20' },
    high:          { label: 'High',          cls: 'bg-danger/10 text-danger border-danger/20' },
  };
  const cfg = map[status] || { label: status || 'Unknown', cls: 'bg-border text-text-secondary border-border' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

// ── AIScoreBadge ────────────────────────────────────────────────────
export function AIScoreBadge({ score, details }) {
  if (score === undefined || score === null) {
    return <span className="text-text-secondary text-xs">—</span>;
  }
  const color = score >= 80 ? 'text-success' : score >= 50 ? 'text-warning' : 'text-danger';
  const bg    = score >= 80 ? 'bg-success/10' : score >= 50 ? 'bg-warning/10' : 'bg-danger/10';
  const title = details
    ? `Company fit ${details.companyFit ?? '—'} · Engagement ${details.engagement ?? '—'} · Source quality ${details.sourceQuality ?? '—'} · Deal potential ${details.dealPotential ?? '—'}`
    : undefined;
  return (
    <div title={title} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${bg} ${color} ${score >= 80 ? 'border-success/20' : score >= 50 ? 'border-warning/20' : 'border-danger/20'}`}>
      ⚡ {score}
    </div>
  );
}

// ── Avatar ──────────────────────────────────────────────────────────
export function Avatar({ src, name, firstName, lastName, size = 'md' }) {
  const fullName = name || [firstName, lastName].filter(Boolean).join(' ') || '?';
  const initials = fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['bg-primary', 'bg-success', 'bg-warning', 'bg-purple-500', 'bg-teal-500'];
  const color  = colors[(initials.charCodeAt(0) || 0) % colors.length];
  const sizeMap = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base' };
  const sz = sizeMap[size] || sizeMap.md;

  if (src) {
    return <img src={src} alt={initials} className={`${sz} rounded-full object-cover shrink-0`} />;
  }
  return (
    <div className={`${sz} rounded-full ${color} flex items-center justify-center text-white font-bold shrink-0`}>
      {initials}
    </div>
  );
}

// ── Pagination ──────────────────────────────────────────────────────
export function Pagination({ page, total, limit, onPageChange }) {
  const pages = Math.ceil((total || 0) / (limit || 20));
  if (!pages || pages <= 1) return null;

  const getPageNumbers = () => {
    const nums = [];
    const start = Math.max(1, page - 2);
    const end   = Math.min(pages, page + 2);
    for (let i = start; i <= end; i++) nums.push(i);
    return nums;
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-border">
      <p className="text-xs text-text-secondary">
        {total} total · Page {page} of {pages}
      </p>
      <div className="flex gap-1">
        <button onClick={() => onPageChange(page - 1)} disabled={page <= 1}
          className="px-3 py-1.5 text-xs rounded-lg border border-border hover:bg-background disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          ← Prev
        </button>
        {getPageNumbers().map(p => (
          <button key={p} onClick={() => onPageChange(p)}
            className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${p === page ? 'bg-primary text-white border-primary' : 'border-border hover:bg-background text-text-secondary'}`}>
            {p}
          </button>
        ))}
        <button onClick={() => onPageChange(page + 1)} disabled={page >= pages}
          className="px-3 py-1.5 text-xs rounded-lg border border-border hover:bg-background disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          Next →
        </button>
      </div>
    </div>
  );
}

// ── Modal ───────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeMap = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${sizeMap[size] || sizeMap.md} bg-surface border border-border rounded-[var(--radius-lg)] shadow-modal animate-scale-in flex flex-col max-h-[90vh]`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <h3 className="font-display font-semibold text-text-primary">{title}</h3>
          <button onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-text-secondary hover:bg-background hover:text-text-primary transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-5">{children}</div>
      </div>
    </div>
  );
}

// ── EmptyState ──────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-background border border-border flex items-center justify-center mb-4">
        {Icon && <Icon size={24} className="text-text-secondary/60" />}
      </div>
      <p className="font-display font-semibold text-text-primary mb-1">{title}</p>
      {description && <p className="text-text-secondary text-sm mb-5 max-w-xs">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

// ── SkeletonRow ─────────────────────────────────────────────────────
export function SkeletonRow({ cols = 5 }) {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-border rounded" style={{ width: `${50 + (i * 13) % 40}%` }} />
        </td>
      ))}
    </tr>
  );
}
