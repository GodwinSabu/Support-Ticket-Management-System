import { Link } from 'react-router-dom';
import { FiArrowLeft, FiHome, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Unauthorized = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const home = !isAuthenticated ? '/' : isAdmin ? '/admin' : '/dashboard';

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-up text-center">
        <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
          <FiShield className="h-7 w-7" />
        </span>

        <p className="text-sm font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
          403 — Forbidden
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Access denied
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          This area is restricted to administrators. Your account does not have the required
          permissions, and the server enforces this independently of the interface.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to={home} className="btn-primary">
            <FiHome className="h-4 w-4" />
            {isAuthenticated ? 'Go to my dashboard' : 'Back to home'}
          </Link>
          <button onClick={() => window.history.back()} className="btn-secondary">
            <FiArrowLeft className="h-4 w-4" />
            Go back
          </button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
