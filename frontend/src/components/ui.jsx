import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FiAlertCircle, FiInbox, FiX } from 'react-icons/fi';
import {
  CATEGORY_STYLES,
  PRIORITY_STYLES,
  STATUS_STYLES,
  initials,
} from '../lib/constants';

/* ------------------------------- Spinner ------------------------------- */

export const Spinner = ({ className = 'h-5 w-5' }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path
      className="opacity-90"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"
    />
  </svg>
);

/** Full-page loader used while auth state or a route is resolving. */
export const PageLoader = ({ label = 'Loading…' }) => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
    <Spinner className="h-8 w-8 text-brand-600 dark:text-brand-400" />
    <p className="text-sm text-muted">{label}</p>
  </div>
);

/* -------------------------------- Badges ------------------------------- */

export const Badge = ({ className = '', children }) => (
  <span className={`badge ${className}`}>{children}</span>
);

const Dot = ({ className }) => (
  <span className={`h-1.5 w-1.5 rounded-full ${className}`} aria-hidden="true" />
);

export const StatusBadge = ({ status }) => (
  <Badge className={STATUS_STYLES[status] || STATUS_STYLES.Open}>
    <Dot
      className={
        { Open: 'bg-blue-500', 'In Progress': 'bg-amber-500', Resolved: 'bg-emerald-500' }[
          status
        ] || 'bg-slate-400'
      }
    />
    {status}
  </Badge>
);

export const PriorityBadge = ({ priority }) => (
  <Badge className={PRIORITY_STYLES[priority] || PRIORITY_STYLES.Low}>{priority}</Badge>
);

export const CategoryBadge = ({ category }) => (
  <Badge className={CATEGORY_STYLES[category] || CATEGORY_STYLES.Other}>{category}</Badge>
);

export const RoleBadge = ({ role }) => (
  <Badge
    className={
      role === 'admin'
        ? 'bg-brand-50 text-brand-700 ring-brand-600/20 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-400/25'
        : 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/25'
    }
  >
    {role === 'admin' ? 'Admin' : 'User'}
  </Badge>
);

/* -------------------------------- Avatar ------------------------------- */

export const Avatar = ({ name, size = 'md', className = '' }) => {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-16 w-16 text-xl',
    xl: 'h-20 w-20 text-2xl',
  };
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br
                  from-brand-500 to-violet-600 font-bold text-white shadow-sm ${sizes[size]} ${className}`}
      aria-hidden="true"
    >
      {initials(name) || '?'}
    </div>
  );
};

/* ------------------------------ Page header ---------------------------- */

export const PageHeader = ({ title, subtitle, icon: Icon, children }) => (
  <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex items-start gap-3">
      {Icon && (
        <span
          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl
                     bg-brand-50 text-brand-600 ring-1 ring-brand-600/10
                     dark:bg-brand-500/10 dark:text-brand-400 dark:ring-brand-400/20"
        >
          <Icon className="h-5 w-5" />
        </span>
      )}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
    </div>
    {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
  </div>
);

/* ------------------------------ Empty state ---------------------------- */

export const EmptyState = ({ icon: Icon = FiInbox, title, description, children }) => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    <div
      className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl
                 bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
    >
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
    {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
    {children && <div className="mt-6">{children}</div>}
  </div>
);

/* -------------------------------- Fields ------------------------------- */

/**
 * Labelled form control. Renders the error slot only when `error` is set so
 * the layout does not jump as validation messages appear.
 */
export const Field = ({ label, error, hint, required, children, className = '' }) => (
  <div className={className}>
    {label && (
      <label className="label">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p className="error-text">
        <FiAlertCircle className="h-3.5 w-3.5 shrink-0" />
        {error}
      </p>
    ) : (
      hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
    )}
  </div>
);

/** Character counter shown under length-limited inputs. */
export const CharCount = ({ value = '', max }) => (
  <span
    className={`text-xs tabular-nums ${
      value.length > max ? 'font-semibold text-red-500' : 'text-slate-400 dark:text-slate-500'
    }`}
  >
    {value.length}/{max}
  </span>
);

/* -------------------------------- Modal -------------------------------- */

export const Modal = ({ open, onClose, title, children, footer }) => {
  // Close on Escape and lock background scrolling while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 animate-fade-in bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-md animate-scale-in overflow-hidden rounded-2xl
                   border border-slate-200 bg-white shadow-lift dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
          <button
            onClick={onClose}
            className="-m-1 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600
                       dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close dialog"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

/** Confirmation dialog used before destructive actions. */
export const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  busy = false,
  danger = true,
}) => (
  <Modal
    open={open}
    onClose={busy ? undefined : onClose}
    title={title}
    footer={
      <>
        <button className="btn-secondary" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button
          className={danger ? 'btn-danger' : 'btn-primary'}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy && <Spinner className="h-4 w-4" />}
          {confirmLabel}
        </button>
      </>
    }
  >
    {message}
  </Modal>
);

/* ------------------------------ Skeletons ------------------------------ */

export const SkeletonCard = () => (
  <div className="card p-5">
    <div className="skeleton h-4 w-3/4" />
    <div className="skeleton mt-3 h-3 w-full" />
    <div className="skeleton mt-2 h-3 w-5/6" />
    <div className="mt-4 flex gap-2">
      <div className="skeleton h-6 w-20 rounded-full" />
      <div className="skeleton h-6 w-16 rounded-full" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 3 }) => (
  <div className="grid gap-4">
    {Array.from({ length: count }, (_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);
