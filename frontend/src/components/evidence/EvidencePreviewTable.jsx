import PropTypes from 'prop-types';
import { DataTable } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';

const CheckIcon = () => (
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
    className="w-4 h-4 inline-block mr-1"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const AlertTriangleIcon = () => (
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
    className="w-4 h-4 inline-block mr-1"
  >
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const columns = [
  {
    key: 'rowNumber',
    header: 'Row',
    sortable: true,
  },
  {
    key: 'measureCode',
    header: 'Measure',
    sortable: true,
  },
  {
    key: 'memberId',
    header: 'Member ID',
    sortable: true,
  },
  {
    key: 'dateOfService',
    header: 'Date of Service',
    sortable: true,
  },
  {
    key: 'provider',
    header: 'Provider',
    sortable: true,
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    render: (row) => (
      <StatusBadge status={row.status === 'valid' ? 'success' : 'warning'}>
        {row.status === 'valid' ? 'Valid' : 'Needs Review'}
      </StatusBadge>
    ),
  },
];

export function EvidencePreviewTable({ data, skippedDuplicates, totalRows }) {
  const parsedCount = data.length;

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div
        className="flex flex-wrap items-center gap-4 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-1.5 text-sm font-medium text-neutral-700">
          <CheckIcon />
          <span>
            {parsedCount} {parsedCount === 1 ? 'row' : 'rows'} parsed
          </span>
          {totalRows > 0 && (
            <span className="text-neutral-400 font-normal">
              of {totalRows} total
            </span>
          )}
        </div>

        {skippedDuplicates > 0 && (
          <div className="flex items-center gap-1.5 text-sm font-medium text-warning">
            <AlertTriangleIcon />
            <span>
              {skippedDuplicates}{' '}
              {skippedDuplicates === 1 ? 'duplicate' : 'duplicates'} skipped
            </span>
          </div>
        )}
      </div>

      {/* Data table */}
      <div className="overflow-x-auto">
        <DataTable columns={columns} data={data} />
      </div>
    </div>
  );
}

EvidencePreviewTable.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      rowNumber: PropTypes.number,
      measureCode: PropTypes.string,
      memberId: PropTypes.string,
      dateOfService: PropTypes.string,
      provider: PropTypes.string,
      status: PropTypes.string,
    })
  ).isRequired,
  skippedDuplicates: PropTypes.number.isRequired,
  totalRows: PropTypes.number.isRequired,
};