import { Link } from 'react-router-dom';
import { FiArrowRight, FiClock, FiUser } from 'react-icons/fi';
import { CategoryBadge, PriorityBadge, StatusBadge } from './ui';
import { timeAgo } from '../lib/constants';

/**
 * Summary card for a ticket. `to` lets the admin list link into the admin
 * detail route while the user list links to its own.
 */
const TicketCard = ({ ticket, to, showOwner = false }) => (
  <Link
    to={to || `/tickets/${ticket._id}`}
    className="card card-hover group block p-5"
    aria-label={`Open ticket: ${ticket.title}`}
  >
    <div className="flex items-start justify-between gap-4">
      <h3
        className="line-clamp-1 font-semibold text-slate-900 transition
                   group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400"
      >
        {ticket.title}
      </h3>
      <FiArrowRight
        className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition-transform
                   group-hover:translate-x-0.5 group-hover:text-brand-500 dark:text-slate-600"
      />
    </div>

    <p className="mt-1.5 line-clamp-2 text-sm text-muted">{ticket.description}</p>

    <div className="mt-4 flex flex-wrap items-center gap-2">
      <StatusBadge status={ticket.status} />
      <PriorityBadge priority={ticket.priority} />
      <CategoryBadge category={ticket.category} />
    </div>

    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-muted dark:border-slate-800">
      <span className="inline-flex items-center gap-1.5">
        <FiClock className="h-3.5 w-3.5" />
        {timeAgo(ticket.createdAt)}
      </span>

      {showOwner && ticket.createdBy && (
        <span className="inline-flex items-center gap-1.5">
          <FiUser className="h-3.5 w-3.5" />
          {ticket.createdBy.fullName}
        </span>
      )}

      {ticket.assignedTo && ticket.assignedTo !== 'Unassigned' && (
        <span className="inline-flex items-center gap-1.5">
          <span className="text-slate-400 dark:text-slate-600">Assigned to</span>
          <span className="font-medium text-slate-600 dark:text-slate-300">
            {ticket.assignedTo}
          </span>
        </span>
      )}
    </div>
  </Link>
);

export default TicketCard;
