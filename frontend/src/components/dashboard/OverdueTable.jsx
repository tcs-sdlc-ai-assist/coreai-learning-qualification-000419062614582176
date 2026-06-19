import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { DataTable } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';

export const OverdueTable = ({ data }) => {
  const columns = useMemo(
    () => [
      {
        key: 'programName',
        header: 'Program Name',
        sortable: true,
        render: (row) => (
          <span className="font-medium text-neutral-900">{row.programName}</span>
        ),
      },
      {
        key: 'employee',
        header: 'Employee',
        sortable: true,
        render: (row) => (
          <span className="text-neutral-700">{row.employee}</span>
        ),
      },
      {
        key: 'dueDate',
        header: 'Due Date',
        sortable: true,
        render: (row) => (
          <span className="text-neutral-600 text-sm">{row.dueDate}</span>
        ),
      },
      {
        key: 'daysOverdue',
        header: 'Days Overdue',
        sortable: true,
        render: (row) => (
          <div className="flex items-center gap-2">
            <span className="font-semibold text-error">{row.daysOverdue}</span>
            <StatusBadge status="overdue" />
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="overflow-x-auto">
      <DataTable
        columns={columns}
        data={data}
        emptyMessage="No overdue items found"
      />
    </div>
  );
};

OverdueTable.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      programName: PropTypes.string.isRequired,
      employee: PropTypes.string.isRequired,
      dueDate: PropTypes.string.isRequired,
      daysOverdue: PropTypes.number.isRequired,
    })
  ).isRequired,
};
