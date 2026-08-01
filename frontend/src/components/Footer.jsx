import { Link } from 'react-router-dom';
import { FiTag } from 'react-icons/fi';

const Footer = () => (
  <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
      <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
        <span
          className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br
                     from-brand-500 to-violet-600 text-white"
        >
          <FiTag className="h-3 w-3" strokeWidth={2.5} />
        </span>
        SupportDesk AI
      </Link>

      <p className="text-center text-xs text-muted">
        MERN Stack Machine Test · Built with React, Express, MongoDB and Google Gemini
      </p>
    </div>
  </footer>
);

export default Footer;
