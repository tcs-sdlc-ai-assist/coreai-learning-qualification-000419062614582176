import PropTypes from 'prop-types';
import { DataTable } from '../common/DataTable';
import { Button } from '../common/Button';

const columns = [
  {
    key: 'programName',
    header: 'Program Name',
    sortable: true,
    render: (row) => row.Program?.name ?? '—',
  },
  {
    key: 'minimumScore',
    header: 'Minimum Score',
    sortable: true,
    render: (row) => row.minimumScore ?? '—',
  },
  {
    key: 'retakeLogic',
    header: 'Retake Logic',
    sortable: true,
    render: (row) => (
      <span className="max-w-xs truncate block" title={row.retakeLogic}>
        {row.retakeLogic || '—'}
      </span>
    ),
  },
  {
    key: 'currentVersion',
    header: 'Current Version',
    sortable: true,
    render: (row) => row.currentVersion ?? '—',
  },
];

export function PolicyTable({ policies, loading, onEdit }) {
  const actionColumn = {
    key: 'actions',
    header: 'Actions',
    sortable: false,
    render: (row) => (
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onEdit(row.id, 'edit')}
          aria-label={`Edit policy for ${row.Program?.name ?? 'unknown program'}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 mr-1"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onEdit(row.id, 'versions')}
          aria-label={`View versions for ${row.Program?.name ?? 'unknown program'}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 mr-1"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Versions
        </Button>
      </div>
    ),
  };

  const allColumns = [...columns, actionColumn];

  return (
    <DataTable
      columns={allColumns}
      data={policies}
      loading={loading}
      searchable
      searchPlaceholder="Search policies…"
      emptyTitle="No policies found"
      emptyDescription="Create your first policy to get started."
    />
  );
}

PolicyTable.propTypes = {
  policies: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      minimumScore: PropTypes.number,
      retakeLogic: PropTypes.string,
      currentVersion: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      Program: PropTypes.shape({
        name: PropTypes.string,
      }),
    })
  ).isRequired,
  loading: PropTypes.bool,
  onEdit: PropTypes.func.isRequired,
};

PolicyTable.defaultProps = {
  loading: false,
};