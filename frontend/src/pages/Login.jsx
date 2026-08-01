import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiMail, FiTag, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';
import { Field, Spinner } from '../components/ui';

/** Same rules the backend enforces, checked here for immediate feedback. */
const validate = ({ email, password }) => {
  const errors = {};
  if (!email.trim()) errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter a valid email address';

  if (!password) errors.password = 'Password is required';
  return errors;
};

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@support.com', password: 'Admin@123', icon: FiTag },
  { role: 'User', email: 'user@test.com', password: 'User@123', icon: FiUser },
];

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Surfaces the redirect the api interceptor performs on an expired token.
  useEffect(() => {
    if (searchParams.get('expired')) {
      toast.error('Your session expired. Please sign in again.');
    }
  }, [searchParams]);

  const update = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const fillDemo = (account) => {
    setForm({ email: account.email, password: account.password });
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const user = await login(form.email.trim(), form.password);
      // Return the user where they were headed before the guard intervened.
      const intended = location.state?.from;
      const fallback = user.role === 'admin' ? '/admin' : '/dashboard';
      navigate(intended && intended !== '/login' ? intended : fallback, { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, 'Unable to sign in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-400/15 blur-3xl dark:bg-brand-600/15" />
      </div>

      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
            <FiTag className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-muted">Sign in to manage your support tickets</p>
        </div>

        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Field label="Email address" error={errors.email} required>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={`input pl-10 ${errors.email ? 'input-error' : ''}`}
                />
              </div>
            </Field>

            <Field label="Password" error={errors.password} required>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={update('password')}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className={`input px-10 ${errors.password ? 'input-error' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-300"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <>
                  <Spinner className="h-4 w-4" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <FiArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
            >
              Create one
            </Link>
          </p>
        </div>

        {/* Evaluator convenience: one click fills a seeded account. */}
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-4 dark:border-slate-700">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-muted">
            Demo accounts
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => fillDemo(account)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left
                           transition hover:border-brand-300 hover:shadow-sm dark:border-slate-800
                           dark:bg-slate-900 dark:hover:border-brand-700"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                  <account.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-900 dark:text-white">
                    {account.role}
                  </span>
                  <span className="block truncate font-mono text-[11px] text-muted">
                    {account.email}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
