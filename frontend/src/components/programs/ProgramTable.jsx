import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { DataTable } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';
import { ConfirmDialog } from '../common/ConfirmDialog';

const EditIcon = () => (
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
    className="w-4 h-4"
  >
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </svg>
);

const ArchiveIcon = () => (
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
    className="w-4 h-4"
  >
    <rect width="20" height="5" x="2" y="3" rx="1" />
    <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
    <path d="M10 12h4" />
  </svg>
);

const statusVariantMap = {
  active: 'success',
  inactive: 'warning',
};

export function ProgramTable({ programs, loading, onEdit, onArchive }) {
  const [archiveTarget, setArchiveTarget] = useState(null);

  const handleArchiveConfirm = useCallback(() => {
    if (archiveTarget) {
      onArchive(archiveTarget.id);
      setArchiveTarget(null);
    }
  }, [archiveTarget, onArchive]);

  const handleArchiveCancel = useCallback(() => {
    setArchiveTarget(null);
  }, []);

  const columns = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
    },
    {
      key: 'targetAudience',
      header: 'Target Audience',
      sortable: true,
    },
    {
      key: 'dueDateLogic',
      header: 'Due Date Logic',
      sortable: true,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => (
        <StatusBadge
          status={row.status}
          variant={statusVariantMap[row.status] || 'info'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEdit(row)}
            aria-label={`Edit ${row.name}`}
          >
            <EditIcon />
            <span className="ml-1">Edit</span>
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setArchiveTarget(row)}
            aria-label={`Archive ${row.name}`}
          >
            <ArchiveIcon />
            <span className="ml-1">Archive</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={programs}
        loading={loading}
        searchEnabled
        searchPlaceholder="Search programs…"
        emptyStateProps={{
          title: 'No programs found',
          description: 'Get started by creating your first program.',
        }}
      />

      <ConfirmDialog
        open={archiveTarget !== null}
        title="Archive Program"
        message={`Are you sure you want to archive "${archiveTarget?.name ?? ''}"? This action can be undone later.`}
        confirmLabel="Archive"
        variant="danger"
        onConfirm={handleArchiveConfirm}
        onCancel={handleArchiveCancel}
      />
    </>
  );
}

ProgramTable.propTypes = {
  programs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
      targetAudience: PropTypes.string,
      dueDateLogic: PropTypes.string,
      status: PropTypes.string,
    })
  ).isRequired,
  loading: PropTypes.bool,
  onEdit: PropTypes.func.isRequired,
  onArchive: PropTypes.func.isRequired,
};

ProgramTable.defaultProps = {
  loading: false,
};