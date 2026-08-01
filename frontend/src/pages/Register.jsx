import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiArrowRight, FiCheck, FiEye, FiEyeOff, FiLock, FiMail, FiTag, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';
import { Field, Spinner } from '../components/ui';

/** Mirrors the express-validator rules on POST /api/auth/register. */
const validate = ({ fullName, email, password, confirmPassword }) => {
  const errors = {};

  if (!fullName.trim()) errors.fullName = 'Full name is required';
  else if (fullName.trim().length < 2) errors.fullName = 'Full name must be at least 2 characters';
  else if (fullName.trim().length > 50) errors.fullName = 'Full name cannot exceed 50 characters';

  if (!email.trim()) errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter a valid email address';

  if (!password) errors.password = 'Password is required';
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters';

  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password';
  else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

  return errors;
};

/** Cheap 0–3 strength signal to nudge users toward a better password. */
const strengthOf = (password) => {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  return score;
};

const STRENGTH = [
  { label: '', bar: '', width: 'w-0' },
  { label: 'Weak', bar: 'bg-red-500', width: 'w-1/3' },
  { label: 'Good', bar: 'bg-amber-500', width: 'w-2/3' },
  { label: 'Strong', bar: 'bg-emerald-500', width: 'w-full' },
];

const Register = () => {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const strength = strengthOf(form.password);
  const matches = form.confirmPassword && form.password === form.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register(form.fullName.trim(), form.email.trim(), form.password);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-400/15 blur-3xl dark:bg-violet-600/15" />
      </div>

      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
            <FiTag className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-muted">Start tracking your support requests today</p>
        </div>

        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Field label="Full name" error={errors.fullName} required>
              <div className="relative">
                <FiUser className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={form.fullName}
                  onChange={update('fullName')}
                  placeholder="Jane Doe"
                  autoComplete="name"
                  className={`input pl-10 ${errors.fullName ? 'input-error' : ''}`}
                />
              </div>
            </Field>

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

            <Field
              label="Password"
              error={errors.password}
              hint={!form.password ? 'At least 6 characters' : undefined}
              required
            >
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={update('password')}
                  placeholder="Create a password"
                  autoComplete="new-password"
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

              {form.password && !errors.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${STRENGTH[strength].bar} ${STRENGTH[strength].width}`}
                    />
                  </div>
                  <span className="w-12 text-right text-xs font-medium text-muted">
                    {STRENGTH[strength].label}
                  </span>
                </div>
              )}
            </Field>

            <Field label="Confirm password" error={errors.confirmPassword} required>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={update('confirmPassword')}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className={`input px-10 ${errors.confirmPassword ? 'input-error' : ''}`}
                />
                {matches && (
                  <FiCheck className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />
                )}
              </div>
            </Field>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <>
                  <Spinner className="h-4 w-4" />
                  Creating account…
                </>
              ) : (
                <>
                  Create account
                  <FiArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
            >
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          New accounts are always created with the <span className="font-semibold">User</span> role.
          Admin access is provisioned by the seed script.
        </p>
      </div>
    </div>
  );
};

export default Register;
