import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiAlertCircle,
  FiArrowRight,
  FiBarChart2,
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiUsers,
  FiZap,
} from 'react-icons/fi';
import { adminApi, errorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import TicketCard from '../components/TicketCard';
import { EmptyState, PageHeader, SkeletonList } from '../components/ui';
import { CATEGORY_BAR } from '../lib/constants';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([adminApi.dashboard(), adminApi.tickets()])
      .then(([statsRes, ticketsRes]) => {
        if (!active) return;
        setStats(statsRes.data.data);
        setRecent(ticketsRes.data.data.slice(0, 6));
      })
      .catch((error) => active && toast.error(errorMessage(error, 'Could not load the dashboard.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const categories = stats?.byCategory ?? [];
  const maxCategory = Math.max(1, ...categories.map((c) => c.count));

  // Share of tickets already closed out — a quick health signal.
  const resolutionRate =
    stats && stats.totalTickets > 0
      ? Math.round((stats.resolvedTickets / stats.totalTickets) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="Admin dashboard"
        subtitle="Live overview of the entire support queue."
        icon={FiBarChart2}
      >
        <Link to="/admin/tickets" className="btn-secondary">
          All tickets
        </Link>
        <Link to="/admin/users" className="btn-primary">
          <FiUsers className="h-4 w-4" />
          Manage users
        </Link>
      </PageHeader>

      {/* Statistics required by the spec */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total tickets"
          value={stats?.totalTickets ?? 0}
          icon={FiFileText}
          tone="brand"
          loading={loading}
          to="/admin/tickets"
        />
        <StatCard
          label="Open"
          value={stats?.openTickets ?? 0}
          icon={FiAlertCircle}
          tone="blue"
          loading={loading}
          hint="Waiting to be picked up"
        />
        <StatCard
          label="In progress"
          value={stats?.inProgressTickets ?? 0}
          icon={FiClock}
          tone="amber"
          loading={loading}
          hint="Currently being handled"
        />
        <StatCard
          label="Resolved"
          value={stats?.resolvedTickets ?? 0}
          icon={FiCheckCircle}
          tone="emerald"
          loading={loading}
          hint={`${resolutionRate}% resolution rate`}
        />
        <StatCard
          label="High priority"
          value={stats?.highPriorityTickets ?? 0}
          icon={FiZap}
          tone="red"
          loading={loading}
          hint="Needs urgent attention"
        />
        <StatCard
          label="Registered users"
          value={stats?.totalUsers ?? 0}
          icon={FiUsers}
          tone="violet"
          loading={loading}
          to="/admin/users"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Category breakdown */}
        <div className="card p-6 lg:col-span-1">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Tickets by category
          </h2>
          <p className="mt-1 text-sm text-muted">Where the volume is coming from.</p>

          <div className="mt-6 space-y-4">
            {loading ? (
              Array.from({ length: 5 }, (_, i) => <div key={i} className="skeleton h-8" />)
            ) : categories.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">No tickets yet.</p>
            ) : (
              categories.map(({ category, count }) => (
                <div key={category}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {category}
                    </span>
                    <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                      {count}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        CATEGORY_BAR[category] || 'bg-slate-400'
                      }`}
                      style={{ width: `${(count / maxCategory) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent tickets */}
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Latest tickets
            </h2>
            <Link
              to="/admin/tickets"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
            >
              View all
              <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <SkeletonList count={3} />
          ) : recent.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={FiFileText}
                title="No tickets in the system"
                description="Once users start raising support requests they will appear here."
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {recent.map((ticket) => (
                <TicketCard
                  key={ticket._id}
                  ticket={ticket}
                  to={`/admin/tickets/${ticket._id}`}
                  showOwner
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
