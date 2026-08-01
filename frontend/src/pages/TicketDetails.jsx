import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiArrowLeft,
  FiCalendar,
  FiEdit3,
  FiHash,
  FiRefreshCw,
  FiTrash2,
  FiUser,
  FiUserCheck,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { adminApi, ticketApi, errorMessage } from '../services/api';
import {
  CategoryBadge,
  ConfirmDialog,
  PageLoader,
  PriorityBadge,
  StatusBadge,
} from '../components/ui';
import { PRIORITIES, STATUSES, formatDate } from '../lib/constants';

/** Read-only key/value row in the details sidebar. */
const Meta = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-3 py-3">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium text-muted">{label}</p>
      <div className="mt-0.5 text-sm text-slate-900 dark:text-slate-200">{children}</div>
    </div>
  </div>
);

const TicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');
  const [assignee, setAssignee] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await ticketApi.getOne(id);
      setTicket(data.data);
      setAssignee(data.data.assignedTo === 'Unassigned' ? '' : data.data.assignedTo);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load this ticket.'));
      navigate(isAdmin ? '/admin/tickets' : '/tickets', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  /* ----------------------------- Admin actions ---------------------------- */

  const runAdminAction = async (key, action, successMessage) => {
    setSaving(key);
    try {
      const { data } = await action();
      setTicket(data.data);
      toast.success(successMessage);
    } catch (error) {
      toast.error(errorMessage(error, 'Update failed.'));
    } finally {
      setSaving('');
    }
  };

  const changeStatus = (status) =>
    runAdminAction('status', () => adminApi.setStatus(id, status), `Status set to ${status}`);

  const changePriority = (priority) =>
    runAdminAction('priority', () => adminApi.setPriority(id, priority), `Priority set to ${priority}`);

  const saveAssignee = (e) => {
    e.preventDefault();
    const name = assignee.trim();
    if (!name) {
      toast.error('Enter the name of a support person');
      return;
    }
    runAdminAction('assign', () => adminApi.assign(id, name), `Assigned to ${name}`);
  };

  /* -------------------------------- Delete -------------------------------- */

  const handleDelete = async () => {
    setDeleting(true);
    try {
      // Admins use the admin route (any ticket); users may only delete their
      // own, and only while it is still Open.
      await (isAdmin ? adminApi.remove(id) : ticketApi.remove(id));
      toast.success('Ticket deleted');
      navigate(isAdmin ? '/admin/tickets' : '/tickets', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete the ticket.'));
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (loading) return <PageLoader label="Loading ticket…" />;
  if (!ticket) return null;

  const canUserModify = !isAdmin && ticket.status === 'Open';
  const backTo = isAdmin ? '/admin/tickets' : '/tickets';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={backTo}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-slate-900 dark:hover:text-white"
      >
        <FiArrowLeft className="h-4 w-4" />
        {isAdmin ? 'Back to all tickets' : 'Back to my tickets'}
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ------------------------------ Main ------------------------------ */}
        <div className="lg:col-span-2">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <CategoryBadge category={ticket.category} />
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {ticket.title}
            </h1>

            <div className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-800">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                Description
              </h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {ticket.description}
              </p>
            </div>

            {canUserModify && (
              <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 dark:border-slate-800 sm:flex-row">
                <Link to={`/tickets/${id}/edit`} className="btn-secondary">
                  <FiEdit3 className="h-4 w-4" />
                  Edit ticket
                </Link>
                <button onClick={() => setConfirmOpen(true)} className="btn-danger">
                  <FiTrash2 className="h-4 w-4" />
                  Delete ticket
                </button>
              </div>
            )}

            {!isAdmin && ticket.status !== 'Open' && (
              <p className="mt-8 rounded-xl surface-muted p-4 text-sm text-muted">
                This ticket is <span className="font-semibold">{ticket.status}</span>, so it can no
                longer be edited or deleted. Raise a new ticket if you need further help.
              </p>
            )}
          </div>

          {/* --------------------------- Admin panel -------------------------- */}
          {isAdmin && (
            <div className="card mt-6 p-6 sm:p-8">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Admin controls
              </h2>
              <p className="mt-1 text-sm text-muted">
                Update the workflow state, re-prioritise, or hand this ticket to a support person.
              </p>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="label">Status</label>
                  <select
                    value={ticket.status}
                    onChange={(e) => changeStatus(e.target.value)}
                    disabled={saving === 'status'}
                    className="input"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Priority</label>
                  <select
                    value={ticket.priority}
                    onChange={(e) => changePriority(e.target.value)}
                    disabled={saving === 'priority'}
                    className="input"
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <form onSubmit={saveAssignee} className="mt-6">
                <label className="label">Assign to a support person</label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    placeholder="e.g. Priya Menon"
                    className="input"
                  />
                  <button
                    type="submit"
                    disabled={saving === 'assign'}
                    className="btn-primary shrink-0"
                  >
                    <FiUserCheck className="h-4 w-4" />
                    Assign
                  </button>
                </div>
              </form>

              <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 dark:border-slate-800 sm:flex-row">
                <button onClick={load} className="btn-secondary">
                  <FiRefreshCw className="h-4 w-4" />
                  Refresh
                </button>
                <button onClick={() => setConfirmOpen(true)} className="btn-danger">
                  <FiTrash2 className="h-4 w-4" />
                  Delete ticket
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ----------------------------- Sidebar ---------------------------- */}
        <aside className="lg:col-span-1">
          <div className="card p-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              Details
            </h2>

            <div className="divide-y divide-line">
              <Meta icon={FiUser} label="Created by">
                {ticket.createdBy?.fullName || 'Unknown'}
                {ticket.createdBy?.email && (
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    {ticket.createdBy.email}
                  </span>
                )}
              </Meta>

              <Meta icon={FiUserCheck} label="Assigned to">
                {ticket.assignedTo && ticket.assignedTo !== 'Unassigned' ? (
                  ticket.assignedTo
                ) : (
                  <span className="text-muted">Unassigned</span>
                )}
              </Meta>

              <Meta icon={FiCalendar} label="Created">
                {formatDate(ticket.createdAt)}
              </Meta>

              <Meta icon={FiRefreshCw} label="Last updated">
                {formatDate(ticket.updatedAt)}
              </Meta>

              <Meta icon={FiHash} label="Ticket ID">
                <code className="break-all font-mono text-xs">{ticket._id}</code>
              </Meta>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        busy={deleting}
        title="Delete this ticket?"
        confirmLabel="Delete ticket"
        message={
          <>
            <span className="font-semibold text-slate-900 dark:text-white">{ticket.title}</span>{' '}
            will be permanently removed. This cannot be undone.
          </>
        }
      />
    </div>
  );
};

export default TicketDetails;
