import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiInfo, FiPlus } from 'react-icons/fi';
import { ticketApi, errorMessage } from '../services/api';
import TicketForm from '../components/TicketForm';
import { PageHeader } from '../components/ui';

const CreateTicket = () => {
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    setBusy(true);
    try {
      const { data } = await ticketApi.create(values);
      toast.success('Ticket created successfully');
      navigate(`/tickets/${data.data._id}`, { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, 'Could not create the ticket.'));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/tickets"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-slate-900 dark:hover:text-white"
      >
        <FiArrowLeft className="h-4 w-4" />
        Back to my tickets
      </Link>

      <PageHeader
        title="Create a support ticket"
        subtitle="Tell us what went wrong and we will get it in front of the right person."
        icon={FiPlus}
      />

      <div
        className="mb-6 flex gap-3 rounded-2xl border border-brand-200 bg-brand-50/60 p-4
                   dark:border-brand-800 dark:bg-brand-500/5"
      >
        <FiInfo className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
        <p className="text-sm text-brand-900 dark:text-brand-200">
          New tickets start with the status <span className="font-semibold">Open</span>. You can
          edit or delete a ticket while it stays open — once an admin moves it to In Progress it
          becomes read-only for you.
        </p>
      </div>

      <div className="card p-6 sm:p-8">
        <TicketForm
          initialValues={{
            title: '',
            description: '',
            category: 'Technical Issue',
            priority: 'Medium',
          }}
          onSubmit={handleSubmit}
          submitLabel="Create ticket"
          busy={busy}
          footer={
            <Link to="/tickets" className="btn-secondary">
              Cancel
            </Link>
          }
        />
      </div>
    </div>
  );
};

export default CreateTicket;
