import { useState } from 'react';
import { FiSave } from 'react-icons/fi';
import { CATEGORIES, PRIORITIES, TICKET_LIMITS } from '../lib/constants';
import { CharCount, Field, Spinner } from './ui';

/** Same constraints the Ticket model and express-validator enforce. */
export const validateTicket = ({ title, description, category, priority }) => {
  const errors = {};
  const { title: t, description: d } = TICKET_LIMITS;

  if (!title.trim()) errors.title = 'Title is required';
  else if (title.trim().length < t.min) errors.title = `Title must be at least ${t.min} characters`;
  else if (title.trim().length > t.max) errors.title = `Title cannot exceed ${t.max} characters`;

  if (!description.trim()) errors.description = 'Description is required';
  else if (description.trim().length < d.min)
    errors.description = `Description must be at least ${d.min} characters`;
  else if (description.trim().length > d.max)
    errors.description = `Description cannot exceed ${d.max} characters`;

  if (!CATEGORIES.includes(category)) errors.category = 'Select a valid category';
  if (!PRIORITIES.includes(priority)) errors.priority = 'Select a valid priority';

  return errors;
};

/**
 * Shared create/edit form. The parent owns submission so it can decide between
 * POST /api/tickets and PATCH /api/tickets/:id.
 */
const TicketForm = ({ initialValues, onSubmit, submitLabel = 'Submit', busy = false, footer }) => {
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const update = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const found = validateTicket(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Field label="Ticket title" error={errors.title} required>
        <input
          type="text"
          value={form.title}
          onChange={update('title')}
          placeholder="Brief summary of the issue"
          className={`input ${errors.title ? 'input-error' : ''}`}
          maxLength={TICKET_LIMITS.title.max + 20}
        />
        <div className="mt-1.5 flex justify-end">
          <CharCount value={form.title} max={TICKET_LIMITS.title.max} />
        </div>
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Category" error={errors.category} required>
          <select
            value={form.category}
            onChange={update('category')}
            className={`input ${errors.category ? 'input-error' : ''}`}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="Priority"
          error={errors.priority}
          hint="How urgently do you need this resolved?"
          required
        >
          <select
            value={form.priority}
            onChange={update('priority')}
            className={`input ${errors.priority ? 'input-error' : ''}`}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Description" error={errors.description} required>
        <textarea
          value={form.description}
          onChange={update('description')}
          rows={7}
          placeholder="Describe what happened, what you expected, and any steps you have already tried…"
          className={`input resize-y ${errors.description ? 'input-error' : ''}`}
          maxLength={TICKET_LIMITS.description.max + 100}
        />
        <div className="mt-1.5 flex justify-end">
          <CharCount value={form.description} max={TICKET_LIMITS.description.max} />
        </div>
      </Field>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 dark:border-slate-800 sm:flex-row sm:justify-end">
        {footer}
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? (
            <>
              <Spinner className="h-4 w-4" />
              Saving…
            </>
          ) : (
            <>
              <FiSave className="h-4 w-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default TicketForm;
