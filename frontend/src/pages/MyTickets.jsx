import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiFileText, FiPlus, FiTag } from 'react-icons/fi';
import { ticketApi, errorMessage } from '../services/api';
import FilterBar from '../components/FilterBar';
import TicketCard from '../components/TicketCard';
import { EmptyState, PageHeader, SkeletonList } from '../components/ui';

const EMPTY_FILTERS = { status: '', priority: '' };

const MyTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Filtering happens server-side so the list stays correct as it grows.
      const { data } = await ticketApi.myTickets(filters);
      setTickets(data.data);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load your tickets.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = Object.values(filters).some(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="My tickets"
        subtitle="Every support request you have raised, newest first."
        icon={FiTag}
      >
        <Link to="/tickets/new" className="btn-primary">
          <FiPlus className="h-4 w-4" />
          New ticket
        </Link>
      </PageHeader>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        resultCount={loading ? undefined : tickets.length}
      />

      {loading ? (
        <SkeletonList count={4} />
      ) : tickets.length === 0 ? (
        <div className="card">
          {filtered ? (
            <EmptyState
              title="No tickets match these filters"
              description="Try clearing the filters to see all of your tickets."
            >
              <button onClick={() => setFilters(EMPTY_FILTERS)} className="btn-secondary">
                Clear filters
              </button>
            </EmptyState>
          ) : (
            <EmptyState
              icon={FiFileText}
              title="No tickets yet"
              description="Raise your first support request and track it right here."
            >
              <Link to="/tickets/new" className="btn-primary">
                <FiPlus className="h-4 w-4" />
                Create a ticket
              </Link>
            </EmptyState>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {tickets.map((ticket) => (
            <TicketCard key={ticket._id} ticket={ticket} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTickets;
