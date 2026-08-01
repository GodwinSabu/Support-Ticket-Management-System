import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCompass, FiHome, FiSearch } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const NotFound = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const home = !isAuthenticated ? '/' : isAdmin ? '/admin' : '/dashboard';

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-up text-center">
        <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
          <FiCompass className="h-7 w-7" />
        </span>

        <p className="font-mono text-5xl font-bold text-slate-200 dark:text-slate-800">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The page you are looking for does not exist, or it may have moved. Check the address
          or head back to familiar ground.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to={home} className="btn-primary">
            <FiHome className="h-4 w-4" />
            {isAuthenticated ? 'Go to dashboard' : 'Back to home'}
          </Link>
          <button onClick={() => window.history.back()} className="btn-secondary">
            <FiArrowLeft className="h-4 w-4" />
            Go back
          </button>
        </div>

        {isAuthenticated && (
          <Link
            to="/tickets"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
          >
            <FiSearch className="h-3.5 w-3.5" />
            Browse tickets instead
          </Link>
        )}
      </div>
    </div>
  );
};

export default NotFound;
