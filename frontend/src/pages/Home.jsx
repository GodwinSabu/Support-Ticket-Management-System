import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiBarChart2,
  FiCheck,
  FiCpu,
  FiFilter,
  FiLock,
  FiMessageSquare,
  FiShield,
  FiTag,
  FiZap,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: FiTag,
    title: 'Full ticket lifecycle',
    body: 'Raise a ticket, track it through Open → In Progress → Resolved, and edit or withdraw it while it is still open.',
  },
  {
    icon: FiCpu,
    title: 'Gemini AI assistant',
    body: 'Ask the built-in assistant how to use the app or troubleshoot an issue. Every conversation is saved privately to your account.',
  },
  {
    icon: FiShield,
    title: 'Role-based access',
    body: 'Users see only their own tickets. Admins get the full queue, assignment controls and live statistics.',
  },
  {
    icon: FiFilter,
    title: 'Filter and search',
    body: 'Slice the queue by status, priority and category, or search across titles, descriptions and assignees.',
  },
  {
    icon: FiBarChart2,
    title: 'Live dashboards',
    body: 'Totals for open, in-progress, resolved and high-priority tickets, plus a category breakdown, updated on every load.',
  },
  {
    icon: FiLock,
    title: 'Secure by default',
    body: 'bcrypt-hashed passwords, JWT sessions, protected routes on both tiers, and the Gemini key kept strictly server-side.',
  },
];

const STEPS = [
  { step: '01', title: 'Create an account', body: 'Register in seconds — your password is hashed with bcrypt before it is ever stored.' },
  { step: '02', title: 'Raise a ticket', body: 'Pick a category and priority, describe the problem, and it lands in the support queue as Open.' },
  { step: '03', title: 'Get help fast', body: 'Ask the AI assistant for instant answers while an admin triages, assigns and resolves your ticket.' },
];

const Home = () => {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  return (
    <div className="overflow-hidden">
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="relative isolate">
        {/* Ambient background wash */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="absolute left-1/2 top-[-12rem] h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-brand-400/20 blur-3xl animate-blob dark:bg-brand-600/20" />
          <div className="absolute right-[-8rem] top-[4rem] h-[26rem] w-[26rem] rounded-full bg-violet-400/20 blur-3xl animate-blob dark:bg-violet-600/15" style={{ animationDelay: '4s' }} />
          <div className="absolute left-[-6rem] top-[12rem] h-[22rem] w-[22rem] rounded-full bg-fuchsia-300/20 blur-3xl animate-blob dark:bg-fuchsia-700/15" style={{ animationDelay: '8s' }} />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span
              className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand-200 bg-white/70
                         px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur
                         dark:border-brand-800 dark:bg-brand-500/10 dark:text-brand-300"
            >
              <FiZap className="h-3.5 w-3.5" />
              Powered by Google Gemini
            </span>

            <h1
              className="mt-6 animate-fade-up text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl"
              style={{ animationDelay: '60ms' }}
            >
              Support that actually
              <br />
              <span className="gradient-text">resolves things</span>
            </h1>

            <p
              className="mx-auto mt-6 max-w-2xl animate-fade-up text-lg leading-relaxed text-slate-600 dark:text-slate-400"
              style={{ animationDelay: '120ms' }}
            >
              A complete customer support ticket management system with role-based dashboards,
              full ticket lifecycle tracking and an AI assistant that answers your questions
              the moment you ask.
            </p>

            <div
              className="mt-10 flex animate-fade-up flex-col items-center justify-center gap-3 sm:flex-row"
              style={{ animationDelay: '180ms' }}
            >
              {isAuthenticated ? (
                <>
                  <Link to={dashboardPath} className="btn-primary w-full sm:w-auto">
                    Go to dashboard
                    <FiArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/chat" className="btn-secondary w-full sm:w-auto">
                    <FiMessageSquare className="h-4 w-4" />
                    Ask the AI assistant
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn-primary w-full sm:w-auto">
                    Get started free
                    <FiArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/login" className="btn-secondary w-full sm:w-auto">
                    Sign in
                  </Link>
                </>
              )}
            </div>

            {isAuthenticated && (
              <p className="mt-5 animate-fade-in text-sm text-muted">
                Signed in as <span className="font-medium text-slate-700 dark:text-slate-300">{user.fullName}</span>
              </p>
            )}
          </div>

          {/* App preview */}
          <div className="mx-auto mt-16 max-w-4xl animate-fade-up" style={{ animationDelay: '240ms' }}>
            <div className="card overflow-hidden p-0 shadow-lift">
              <div className="flex items-center gap-1.5 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-3 font-mono text-xs text-muted">supportdesk-ai</span>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-3">
                {[
                  { label: 'Open', value: '5', tone: 'text-blue-600 dark:text-blue-400' },
                  { label: 'In Progress', value: '2', tone: 'text-amber-600 dark:text-amber-400' },
                  { label: 'Resolved', value: '2', tone: 'text-emerald-600 dark:text-emerald-400' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl surface-muted p-4">
                    <p className="text-xs font-medium text-muted">{stat.label}</p>
                    <p className={`mt-1 text-2xl font-bold tabular-nums ${stat.tone}`}>{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 px-5 pb-5">
                {[
                  { title: 'Unable to log in after password reset', status: 'Open', tone: 'bg-blue-500' },
                  { title: 'Payment charged twice for the same invoice', status: 'In Progress', tone: 'bg-amber-500' },
                  { title: 'Does the Pro plan include API access?', status: 'Resolved', tone: 'bg-emerald-500' },
                ].map((row) => (
                  <div
                    key={row.title}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800"
                  >
                    <span className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                      {row.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-muted">
                      <span className={`h-1.5 w-1.5 rounded-full ${row.tone}`} />
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------- Features ----------------------------- */}
      <section className="border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/40 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Everything a support desk needs
            </h2>
            <p className="mt-4 text-base text-muted">
              Built end to end on the MERN stack, with security and role separation enforced on
              the server rather than merely hidden in the interface.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card card-hover p-6">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600
                             ring-1 ring-brand-600/10 dark:bg-brand-500/10 dark:text-brand-400 dark:ring-brand-400/20"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- How it works --------------------------- */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Up and running in three steps
            </h2>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ step, title, body }) => (
              <div key={step} className="relative">
                <span className="font-mono text-5xl font-bold text-brand-100 dark:text-brand-500/20">
                  {step}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------- CTA -------------------------------- */}
      {!isAuthenticated && (
        <section className="px-4 pb-24 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 px-6 py-16 text-center shadow-lift sm:px-16">
            <div className="pointer-events-none absolute inset-0 opacity-20" aria-hidden="true">
              <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/30 blur-3xl" />
              <div className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
            </div>

            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to raise your first ticket?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-white/85">
                Create an account and get instant answers from the AI assistant while our team
                works through your request.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/register"
                  className="btn w-full bg-white text-brand-700 shadow-sm hover:bg-slate-50 active:scale-[.98] sm:w-auto"
                >
                  Create free account
                  <FiArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="btn w-full border border-white/30 text-white hover:bg-white/10 active:scale-[.98] sm:w-auto"
                >
                  Sign in
                </Link>
              </div>

              <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/80">
                {['No credit card required', 'Free forever', 'AI assistant included'].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <FiCheck className="h-4 w-4" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
