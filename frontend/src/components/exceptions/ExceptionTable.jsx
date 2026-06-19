import PropTypes from 'prop-types';
import { DataTable } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';

/**
 * Maps confidence levels to StatusBadge variants.
 */
const confidenceVariantMap = {
  high: 'success',
  medium: 'warning',
  low: 'error',
};

/**
 * Maps exception states to StatusBadge variants.
 */
const stateVariantMap = {
  Pending: 'warning',
  Approved: 'success',
  Overridden: 'info',
  Rejected: 'error',
};

/**
 * Returns SLA color classes based on hours remaining.
 * @param {string} slaDue - ISO date string
 * @returns {{ text: string, label: string }}
 */
function getSlaStatus(slaDue) {
  if (!slaDue) {
    return { text: 'text-neutral-400', label: 'N/A' };
  }

  const now = new Date();
  const due = new Date(slaDue);
  const hoursRemaining = (due - now) / (1000 * 60 * 60);

  if (hoursRemaining < 0) {
    return { text: 'text-error font-semibold', label: 'Overdue' };
  }
  if (hoursRemaining < 4) {
    return { text: 'text-error', label: `${Math.max(0, Math.floor(hoursRemaining))}h remaining` };
  }
  if (hoursRemaining < 24) {
    return { text: 'text-warning', label: `${Math.floor(hoursRemaining)}h remaining` };
  }
  return { text: 'text-success', label: `${Math.floor(hoursRemaining / 24)}d remaining` };
}

/**
 * Formats an ISO date string for display.
 * @param {string} dateStr - ISO date string
 * @returns {string}
 */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr));
  } catch {
    return '—';
  }
}

/**
 * ExceptionTable renders a DataTable of exceptions with sortable, searchable columns.
 */
export function ExceptionTable({ exceptions, loading, onReview }) {
  const columns = [
    {
      key: 'evidenceRef',
      header: 'Evidence Ref',
      sortable: true,
      render: (row) => (
        <span className="font-medium text-neutral-900">
          {row.Evidence?.employeeRef ?? '—'}
        </span>
      ),
    },
    {
      key: 'confidence',
      header: 'Confidence',
      sortable: true,
      render: (row) => {
        const level = row.confidence ?? 'low';
        return (
          <StatusBadge
            variant={confidenceVariantMap[level] ?? 'warning'}
            label={level.charAt(0).toUpperCase() + level.slice(1)}
          />
        );
      },
    },
    {
      key: 'state',
      header: 'State',
      sortable: true,
      render: (row) => {
        const state = row.state ?? 'Pending';
        return (
          <StatusBadge
            variant={stateVariantMap[state] ?? 'warning'}
            label={state}
          />
        );
      },
    },
    {
      key: 'slaDue',
      header: 'SLA Due',
      sortable: true,
      render: (row) => {
        const sla = getSlaStatus(row.slaDue);
        return (
          <div className="flex flex-col">
            <span className={`text-sm ${sla.text}`}>
              {formatDate(row.slaDue)}
            </span>
            <span className={`text-xs ${sla.text}`}>{sla.label}</span>
          </div>
        );
      },
    },
    {
      key: 'reviewer',
      header: 'Reviewer',
      sortable: true,
      render: (row) => (
        <span className="text-sm text-neutral-700">
          {row.reviewer ?? '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      sortable: false,
      render: (row) => (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onReview(row)}
          aria-label={`Review exception ${row.Evidence?.employeeRef ?? row.id}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 mr-1 inline-block"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Review
        </Button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={exceptions}
      loading={loading}
      searchable
      emptyMessage="No exceptions found"
    />
  );
}

ExceptionTable.propTypes = {
  exceptions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      Evidence: PropTypes.shape({
        employeeRef: PropTypes.string,
      }),
      confidence: PropTypes.string,
      state: PropTypes.string,
      slaDue: PropTypes.string,
      reviewer: PropTypes.string,
    })
  ).isRequired,
  loading: PropTypes.bool,
  onReview: PropTypes.func.isRequired,
};

ExceptionTable.defaultProps = {
  loading: false,
};