import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiSearch, FiUsers, FiX } from 'react-icons/fi';
import { adminApi, errorMessage } from '../services/api';
import { Avatar, EmptyState, PageHeader, RoleBadge, SkeletonList } from '../components/ui';
import { formatDate, timeAgo } from '../lib/constants';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search), search ? 350 : 0);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.users({ search: query });
      setUsers(data.data);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load users.'));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="Registered users"
        subtitle="Everyone with an account, and how many tickets they have raised."
        icon={FiUsers}
      />

      <div className="card mb-6 p-4">
        <div className="relative">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="input pl-9 pr-9"
            aria-label="Search users"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 transition hover:text-slate-600"
              aria-label="Clear search"
            >
              <FiX className="h-4 w-4" />
            </button>
          )}
        </div>

        {!loading && (
          <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-muted dark:border-slate-800">
            Showing{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{users.length}</span>{' '}
            {users.length === 1 ? 'user' : 'users'}
          </p>
        )}
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : users.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FiUsers}
            title={query ? 'No users match your search' : 'No registered users'}
            description={
              query
                ? 'Try a different name or email address.'
                : 'Users will appear here as soon as they register.'
            }
          >
            {query && (
              <button onClick={() => setSearch('')} className="btn-secondary">
                Clear search
              </button>
            )}
          </EmptyState>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="surface-muted text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Tickets</th>
                    <th className="px-4 py-3 font-semibold">Registered</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {users.map((user) => (
                    <tr key={user._id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.fullName} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {user.fullName}
                            </p>
                            <p className="truncate text-xs text-muted">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <RoleBadge role={user.role} />
                      </td>

                      <td className="px-4 py-3">
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                          {user.ticketCount}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <p className="text-slate-700 dark:text-slate-300">
                          {formatDate(user.createdAt)}
                        </p>
                        <p className="text-xs text-muted">{timeAgo(user.createdAt)}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {users.map((user) => (
              <div key={user._id} className="card p-5">
                <div className="flex items-center gap-3">
                  <Avatar name={user.fullName} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900 dark:text-white">
                      {user.fullName}
                    </p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <RoleBadge role={user.role} />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span className="text-muted">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {user.ticketCount}
                    </span>{' '}
                    {user.ticketCount === 1 ? 'ticket' : 'tickets'}
                  </span>
                  <span className="text-muted">Joined {timeAgo(user.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminUsers;
