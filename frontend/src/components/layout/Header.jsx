import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';

/**
 * Application header bar.
 * Sticky top, contains hamburger toggle, brand logo, user info, and logout.
 */
export function Header({ onToggleSidebar }) {
  const { user, logout } = useAuth();

  return (
    <header
      className={clsx(
        'sticky top-0 z-30 bg-white shadow-sm border-b border-neutral-200',
        'flex items-center justify-between px-4 py-3 lg:px-6'
      )}
    >
      {/* Left side */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className={clsx(
            'p-2 rounded-lg text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100',
            'transition-colors duration-200 lg:hidden',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
          )}
          aria-label="Toggle sidebar"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <span className="text-primary-700 font-bold text-xl select-none">
          Core.AI
        </span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Notification slot — placeholder for NotificationBell */}
        <div id="notification-slot" />

        {/* User info */}
        {user && (
          <div className="flex items-center gap-3">
            <span
              className="hidden sm:inline-block text-sm text-neutral-600 font-medium"
              role="status"
            >
              {user.role}
            </span>

            <button
              type="button"
              onClick={logout}
              className={clsx(
                'inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700',
                'transition-colors duration-200',
                'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
                'rounded-lg px-2 py-1.5'
              )}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

Header.propTypes = {
  onToggleSidebar: PropTypes.func.isRequired,
};
