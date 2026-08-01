import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiAlertTriangle, FiArrowLeft, FiEdit3 } from 'react-icons/fi';
import { ticketApi, errorMessage } from '../services/api';
import TicketForm from '../components/TicketForm';
import { PageHeader, PageLoader } from '../components/ui';

const EditTicket = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    ticketApi
      .getOne(id)
      .then(({ data }) => active && setTicket(data.data))
      .catch((error) => {
        if (!active) return;
        toast.error(errorMessage(error, 'Could not load this ticket.'));
        navigate('/tickets', { replace: true });
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id, navigate]);

  const handleSubmit = async (values) => {
    setBusy(true);
    try {
      await ticketApi.update(id, values);
      toast.success('Ticket updated successfully');
      navigate(`/tickets/${id}`, { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update the ticket.'));
      setBusy(false);
    }
  };

  if (loading) return <PageLoader label="Loading ticket…" />;
  if (!ticket) return null;

  // The API rejects edits to non-open tickets; say so before the user types.
  if (ticket.status !== 'Open') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="card p-8 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
            <FiAlertTriangle className="h-5 w-5" />
          </span>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
            This ticket can no longer be edited
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Its status is <span className="font-semibold">{ticket.status}</span>. Only tickets
            that are still <span className="font-semibold">Open</span> can be changed. Reply on
            the ticket or raise a new one if you need further help.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link to={`/tickets/${id}`} className="btn-primary">
              View ticket
            </Link>
            <Link to="/tickets" className="btn-secondary">
              Back to my tickets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={`/tickets/${id}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-slate-900 dark:hover:text-white"
      >
        <FiArrowLeft className="h-4 w-4" />
        Back to ticket
      </Link>

      <PageHeader
        title="Edit ticket"
        subtitle="Update the details while this ticket is still open."
        icon={FiEdit3}
      />

      <div className="card p-6 sm:p-8">
        <TicketForm
          initialValues={{
            title: ticket.title,
            description: ticket.description,
            category: ticket.category,
            priority: ticket.priority,
          }}
          onSubmit={handleSubmit}
          submitLabel="Save changes"
          busy={busy}
          footer={
            <Link to={`/tickets/${id}`} className="btn-secondary">
              Cancel
            </Link>
          }
        />
      </div>
    </div>
  );
};

export default EditTicket;
