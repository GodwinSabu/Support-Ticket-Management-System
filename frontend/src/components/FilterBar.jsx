import { FiSearch, FiX } from 'react-icons/fi';
import { CATEGORIES, PRIORITIES, STATUSES } from '../lib/constants';

const Select = ({ value, onChange, placeholder, options }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} className="input sm:w-auto">
    <option value="">{placeholder}</option>
    {options.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
);

/**
 * Filter/search controls shared by the user and admin ticket lists.
 * `showCategory` and `showSearch` are off for the user list, which the spec
 * only requires to filter by status and priority.
 */
const FilterBar = ({
  filters,
  onChange,
  showCategory = false,
  showSearch = false,
  resultCount,
}) => {
  const active = Object.values(filters).filter(Boolean).length;

  const set = (key) => (value) => onChange({ ...filters, [key]: value });
  const reset = () =>
    onChange(Object.fromEntries(Object.keys(filters).map((key) => [key, ''])));

  return (
    <div className="card mb-6 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {showSearch && (
          <div className="relative flex-1 sm:min-w-[220px]">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => set('search')(e.target.value)}
              placeholder="Search by title, description or assignee…"
              className="input pl-9"
              aria-label="Search tickets"
            />
          </div>
        )}

        <Select
          value={filters.status}
          onChange={set('status')}
          placeholder="All statuses"
          options={STATUSES}
        />
        <Select
          value={filters.priority}
          onChange={set('priority')}
          placeholder="All priorities"
          options={PRIORITIES}
        />
        {showCategory && (
          <Select
            value={filters.category}
            onChange={set('category')}
            placeholder="All categories"
            options={CATEGORIES}
          />
        )}

        {active > 0 && (
          <button onClick={reset} className="btn-ghost btn-sm shrink-0">
            <FiX className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      {typeof resultCount === 'number' && (
        <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-muted dark:border-slate-800">
          Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{resultCount}</span>{' '}
          {resultCount === 1 ? 'ticket' : 'tickets'}
          {active > 0 && ` · ${active} filter${active === 1 ? '' : 's'} applied`}
        </p>
      )}
    </div>
  );
};

export default FilterBar;
