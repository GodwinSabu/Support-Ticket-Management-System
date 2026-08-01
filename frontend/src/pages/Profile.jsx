import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiCalendar,
  FiCheckCircle,
  FiFileText,
  FiHash,
  FiLogOut,
  FiMail,
  FiMessageSquare,
  FiShield,
  FiUser,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { adminApi, ticketApi, errorMessage } from '../services/api';
import { Avatar, PageHeader, RoleBadge } from '../components/ui';
import { formatDate } from '../lib/constants';

const Row = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-3 py-4">
    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl surface-muted text-slate-500 dark:text-slate-400">
      <Icon className="h-4 w-4" />
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium text-muted">{label}</p>
      <div className="mt-0.5 break-words text-sm font-medium text-slate-900 dark:text-slate-200">
        {children}
      </div>
    </div>
  </div>
);

const Profile = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  // Admins see queue-wide totals; users see their own ticket counts.
  useEffect(() => {
    let active = true;

    const request = isAdmin ? adminApi.dashboard() : ticketApi.myTickets();

    request
      .then(({ data }) => {
        if (!active) return;
        if (isAdmin) {
          setStats({ total: data.data.totalTickets, resolved: data.data.resolvedTickets });
        } else {
          const tickets = data.data;
          setStats({
            total: tickets.length,
            resolved: tickets.filter((t) => t.status === 'Resolved').length,
          });
        }
      })
      .catch((error) => active && toast.error(errorMessage(error, 'Could not load your stats.')));

    return () => {
      active = false;
    };
  }, [isAdmin]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader title="My profile" subtitle="Your account details and activity." icon={FiUser} />

      {/* Identity card */}
      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-brand-600 via-violet-600 to-fuchsia-600" />

        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="rounded-full ring-4 ring-white dark:ring-slate-900">
                <Avatar name={user.fullName} size="xl" />
              </div>
              <div className="pb-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {user.fullName}
                </h2>
                <p className="text-sm text-muted">{user.email}</p>
              </div>
            </div>

            <div className="pb-1">
              <RoleBadge role={user.role} />
            </div>
          </div>
        </div>
      </div>

      {/* Activity */}
      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted">
                {isAdmin ? 'Tickets in system' : 'Tickets raised'}
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                <FiFileText className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.total}
            </p>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted">Resolved</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <FiCheckCircle className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.resolved}
            </p>
          </div>
        </div>
      )}

      {/* Account details */}
      <div className="card mt-6 p-6">
        <h2 className="mb-2 text-base font-semibold text-slate-900 dark:text-white">
          Account details
        </h2>

        <div className="divide-y divide-line">
          <Row icon={FiUser} label="Full name">
            {user.fullName}
          </Row>
          <Row icon={FiMail} label="Email address">
            {user.email}
          </Row>
          <Row icon={FiShield} label="Role">
            {isAdmin
              ? 'Administrator — full access to every ticket and user'
              : 'User — access limited to your own tickets and chats'}
          </Row>
          {user.createdAt && (
            <Row icon={FiCalendar} label="Member since">
              {formatDate(user.createdAt)}
            </Row>
          )}
          <Row icon={FiHash} label="Account ID">
            <code className="font-mono text-xs">{user._id}</code>
          </Row>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {!isAdmin && (
          <Link to="/tickets" className="btn-secondary">
            <FiFileText className="h-4 w-4" />
            My tickets
          </Link>
        )}
        <Link to="/chat" className="btn-secondary">
          <FiMessageSquare className="h-4 w-4" />
          AI assistant
        </Link>
        <button onClick={handleLogout} className="btn-danger sm:ml-auto">
          <FiLogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
};

export default Profile;
