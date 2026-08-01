import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiMessageSquare,
  FiPlus,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { ticketApi, errorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import TicketCard from '../components/TicketCard';
import { EmptyState, SkeletonList } from '../components/ui';

const UserDashboard = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    ticketApi
      .myTickets()
      .then(({ data }) => active && setTickets(data.data))
      .catch((error) => active && toast.error(errorMessage(error, 'Could not load your tickets.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  // Derived from the single list the API already returned — no extra requests.
  const stats = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter((t) => t.status === 'Open').length,
      inProgress: tickets.filter((t) => t.status === 'In Progress').length,
      resolved: tickets.filter((t) => t.status === 'Resolved').length,
    }),
    [tickets]
  );

  const recent = tickets.slice(0, 4);
  const firstName = user.fullName.split(' ')[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Greeting */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Here is a snapshot of your support requests.
          </p>
        </div>
        <Link to="/tickets/new" className="btn-primary shrink-0">
          <FiPlus className="h-4 w-4" />
          New ticket
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total tickets"
          value={stats.total}
          icon={FiFileText}
          tone="brand"
          loading={loading}
          to="/tickets"
        />
        <StatCard
          label="Open"
          value={stats.open}
          icon={FiAlertCircle}
          tone="blue"
          loading={loading}
          hint="Awaiting triage"
        />
        <StatCard
          label="In progress"
          value={stats.inProgress}
          icon={FiClock}
          tone="amber"
          loading={loading}
          hint="Being worked on"
        />
        <StatCard
          label="Resolved"
          value={stats.resolved}
          icon={FiCheckCircle}
          tone="emerald"
          loading={loading}
          hint="Closed out"
        />
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          to="/tickets/new"
          className="card card-hover group flex items-center gap-4 p-5"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <FiPlus className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-slate-900 dark:text-white">
              Raise a new ticket
            </span>
            <span className="block text-sm text-muted">
              Describe your issue and we will pick it up
            </span>
          </span>
          <FiArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500 dark:text-slate-600" />
        </Link>

        <Link to="/chat" className="card card-hover group flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
            <FiMessageSquare className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-slate-900 dark:text-white">
              Ask the AI assistant
            </span>
            <span className="block text-sm text-muted">
              Get an instant answer without waiting
            </span>
          </span>
          <FiArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500 dark:text-slate-600" />
        </Link>
      </div>

      {/* Recent tickets */}
      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recent tickets</h2>
          {tickets.length > 0 && (
            <Link
              to="/tickets"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
            >
              View all
              <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {loading ? (
          <SkeletonList count={3} />
        ) : recent.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={FiFileText}
              title="No tickets yet"
              description="When you raise a support request it will show up here so you can track its progress."
            >
              <Link to="/tickets/new" className="btn-primary">
                <FiPlus className="h-4 w-4" />
                Create your first ticket
              </Link>
            </EmptyState>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {recent.map((ticket) => (
              <TicketCard key={ticket._id} ticket={ticket} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
