import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiExternalLink, FiTag, FiTrash2 } from 'react-icons/fi';
import { adminApi, errorMessage } from '../services/api';
import FilterBar from '../components/FilterBar';
import TicketCard from '../components/TicketCard';
import {
  CategoryBadge,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SkeletonList,
} from '../components/ui';
import { PRIORITIES, STATUSES, timeAgo } from '../lib/constants';

const EMPTY_FILTERS = { search: '', status: '', priority: '', category: '' };

const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [query, setQuery] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce only the free-text search; dropdowns apply immediately.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(filters), filters.search ? 350 : 0);
    return () => clearTimeout(timer);
  }, [filters]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.tickets(query);
      setTickets(data.data);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load tickets.'));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  /** Applies an inline change and swaps the updated row back into the list. */
  const patch = async (id, action, message) => {
    setSavingId(id);
    try {
      const { data } = await action();
      setTickets((prev) => prev.map((t) => (t._id === id ? data.data : t)));
      toast.success(message);
    } catch (error) {
      toast.error(errorMessage(error, 'Update failed.'));
    } finally {
      setSavingId('');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminApi.remove(target._id);
      setTickets((prev) => prev.filter((t) => t._id !== target._id));
      toast.success('Ticket deleted');
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete the ticket.'));
    } finally {
      setDeleting(false);
      setTarget(null);
    }
  };

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="All tickets"
        subtitle="Search, filter, triage and assign every ticket in the system."
        icon={FiTag}
      />

      <FilterBar
        filters={filters}
        onChange={setFilters}
        showCategory
        showSearch
        resultCount={loading ? undefined : tickets.length}
      />

      {loading ? (
        <SkeletonList count={5} />
      ) : tickets.length === 0 ? (
        <div className="card">
          <EmptyState
            title={hasFilters ? 'No tickets match these filters' : 'No tickets yet'}
            description={
              hasFilters
                ? 'Try widening your search or clearing the filters.'
                : 'Tickets raised by users will show up here.'
            }
          >
            {hasFilters && (
              <button onClick={() => setFilters(EMPTY_FILTERS)} className="btn-secondary">
                Clear filters
              </button>
            )}
          </EmptyState>
        </div>
      ) : (
        <>
          {/* Desktop: dense table with inline controls */}
          <div className="card hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="surface-muted text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Ticket</th>
                    <th className="px-4 py-3 font-semibold">Requester</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Priority</th>
                    <th className="px-4 py-3 font-semibold">Assigned</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {tickets.map((ticket) => (
                    <tr
                      key={ticket._id}
                      className={`transition hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                        savingId === ticket._id ? 'opacity-60' : ''
                      }`}
                    >
                      <td className="max-w-xs px-5 py-3">
                        <Link
                          to={`/admin/tickets/${ticket._id}`}
                          className="line-clamp-1 font-semibold text-slate-900 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                        >
                          {ticket.title}
                        </Link>
                        <div className="mt-1.5 flex items-center gap-2">
                          <CategoryBadge category={ticket.category} />
                          <span className="text-xs text-muted">{timeAgo(ticket.createdAt)}</span>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-700 dark:text-slate-300">
                          {ticket.createdBy?.fullName || '—'}
                        </p>
                        <p className="truncate text-xs text-muted">{ticket.createdBy?.email}</p>
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={ticket.status}
                          disabled={savingId === ticket._id}
                          onChange={(e) =>
                            patch(
                              ticket._id,
                              () => adminApi.setStatus(ticket._id, e.target.value),
                              `Status set to ${e.target.value}`
                            )
                          }
                          className="input px-2 py-1.5 text-xs"
                          aria-label={`Status for ${ticket.title}`}
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={ticket.priority}
                          disabled={savingId === ticket._id}
                          onChange={(e) =>
                            patch(
                              ticket._id,
                              () => adminApi.setPriority(ticket._id, e.target.value),
                              `Priority set to ${e.target.value}`
                            )
                          }
                          className="input px-2 py-1.5 text-xs"
                          aria-label={`Priority for ${ticket.title}`}
                        >
                          {PRIORITIES.map((priority) => (
                            <option key={priority} value={priority}>
                              {priority}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        {ticket.assignedTo && ticket.assignedTo !== 'Unassigned' ? (
                          <span className="text-slate-700 dark:text-slate-300">
                            {ticket.assignedTo}
                          </span>
                        ) : (
                          <span className="text-xs text-muted">Unassigned</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/admin/tickets/${ticket._id}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
                            title="Open ticket"
                          >
                            <FiExternalLink className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => setTarget(ticket)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                            title="Delete ticket"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile/tablet: cards, with controls on the detail page */}
          <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket._id}
                ticket={ticket}
                to={`/admin/tickets/${ticket._id}`}
                showOwner
              />
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        onConfirm={handleDelete}
        busy={deleting}
        title="Delete this ticket?"
        confirmLabel="Delete ticket"
        message={
          <>
            <span className="font-semibold text-slate-900 dark:text-white">{target?.title}</span>{' '}
            will be permanently removed for everyone. This cannot be undone.
          </>
        }
      />
    </div>
  );
};

export default AdminTickets;
