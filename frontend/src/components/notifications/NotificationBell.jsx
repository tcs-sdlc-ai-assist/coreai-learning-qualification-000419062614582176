import { useEffect, useRef, useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useAlerts } from '../../hooks/useAlerts';

/**
 * Formats a date/timestamp into a human-readable "time ago" string.
 * @param {string|number|Date} timestamp
 * @returns {string}
 */
function timeAgo(timestamp) {
  const now = Date.now();
  const then = new Date(timestamp).getTime();
  const diffMs = now - then;

  if (diffMs < 0) {
    return 'just now';
  }

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) {
    return 'just now';
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  if (hours < 24) {
    return `${hours}h ago`;
  }
  return `${days}d ago`;
}

/**
 * NotificationBell — displays a bell icon with an unread-count badge and a
 * toggleable dropdown listing unread alerts. Clicking an alert marks it as read.
 */
export function NotificationBell({ className }) {
  const { alerts, unreadCount, markRead, loading, error } = useAlerts();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  const toggleDropdown = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  /* Close dropdown on outside click */
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  /* Close dropdown on Escape key */
  useEffect(() => {
    if (!open) return;

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleMarkRead = useCallback(
    async (id) => {
      await markRead(id);
    },
    [markRead]
  );

  return (
    <div ref={containerRef} className={clsx('relative inline-block', className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleDropdown}
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="true"
        className={clsx(
          'relative p-2 rounded-lg transition-colors duration-150',
          'text-neutral-600 hover:text-primary-700 hover:bg-primary-50',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
        )}
      >
        {/* Bell SVG icon */}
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
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>

        {/* Unread count badge */}
        {unreadCount > 0 && (
          <span
            aria-live="polite"
            role="status"
            className={clsx(
              'absolute -top-0.5 -right-0.5 flex items-center justify-center',
              'min-w-[18px] h-[18px] px-1 text-xs font-semibold leading-none',
              'bg-error text-white rounded-full',
              'transition-transform duration-150'
            )}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          role="menu"
          className={clsx(
            'absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto',
            'bg-white rounded-xl shadow-card border border-neutral-200',
            'z-50'
          )}
        >
          <div className="px-4 py-3 border-b border-neutral-100">
            <h3 className="text-sm font-semibold text-neutral-900">
              Notifications
            </h3>
          </div>

          {/* Loading state */}
          {loading && alerts.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-neutral-500">
              Loading notifications…
            </div>
          )}

          {/* Error state */}
          {error && (
            <div
              role="alert"
              className="px-4 py-3 text-sm text-error bg-error/5"
            >
              {error}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && alerts.length === 0 && (
            <div className="px-4 py-8 text-center">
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
                className="mx-auto mb-2 text-neutral-300"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
              <p className="text-sm text-neutral-500">
                No new notifications
              </p>
            </div>
          )}

          {/* Alert list */}
          {alerts.length > 0 && (
            <ul className="divide-y divide-neutral-100">
              {alerts.map((alert) => (
                <li key={alert.id}>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleMarkRead(alert.id)}
                    className={clsx(
                      'w-full text-left px-4 py-3',
                      'hover:bg-primary-50 focus:bg-primary-50',
                      'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500',
                      'transition-colors duration-150'
                    )}
                  >
                    <p className="text-sm text-neutral-800 leading-snug">
                      {alert.message}
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      {timeAgo(alert.createdAt || alert.timestamp)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

NotificationBell.propTypes = {
  className: PropTypes.string,
};

NotificationBell.defaultProps = {
  className: '',
};