import PropTypes from 'prop-types';
import { DataTable } from '../common/DataTable';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

function truncateJson(value, maxLength = 80) {
  if (!value) return '—';
  try {
    const str = typeof value === 'string' ? value : JSON.stringify(value);
    if (str.length <= maxLength) return str;
    return `${str.slice(0, maxLength)}…`;
  } catch {
    return '—';
  }
}

const columns = [
  {
    key: 'versionNumber',
    header: 'Version No',
    sortable: true,
    render: (row) => (
      <span className="font-medium text-neutral-900">
        {row.versionNumber ?? row.version ?? '—'}
      </span>
    ),
  },
  {
    key: 'snapshot',
    header: 'Snapshot',
    sortable: false,
    render: (row) => (
      <span
        className="block max-w-xs truncate text-xs font-mono text-neutral-600"
        title={typeof row.snapshot === 'string' ? row.snapshot : JSON.stringify(row.snapshot)}
      >
        {truncateJson(row.snapshot)}
      </span>
    ),
  },
  {
    key: 'createdAt',
    header: 'Created At',
    sortable: true,
    render: (row) => (
      <span className="text-sm text-neutral-700">
        {formatDate(row.createdAt)}
      </span>
    ),
  },
];

export function PolicyVersionTable({ versions, loading }) {
  return (
    <DataTable
      columns={columns}
      data={versions}
      loading={loading}
      searchable={false}
      emptyTitle="No versions found"
      emptyDescription="This policy has no version history yet."
    />
  );
}

PolicyVersionTable.propTypes = {
  versions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      versionNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      version: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      snapshot: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
      createdAt: PropTypes.string,
    })
  ).isRequired,
  loading: PropTypes.bool,
};

PolicyVersionTable.defaultProps = {
  loading: false,
};