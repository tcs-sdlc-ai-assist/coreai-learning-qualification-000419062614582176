import PropTypes from 'prop-types';
import clsx from 'clsx';

const statusVariants = {
  active: 'bg-success-light text-success border border-success/20',
  approved: 'bg-success-light text-success border border-success/20',
  pending: 'bg-warning-light text-warning border border-warning/20',
  rejected: 'bg-error-light text-error border border-error/20',
  archived: 'bg-error-light text-error border border-error/20',
  inactive: 'bg-neutral-100 text-neutral-500 border border-neutral-200',
  overridden: 'bg-orange-50 text-orange-600 border border-orange-200',
};

export function StatusBadge({ status, className }) {
  const normalizedStatus = status?.toLowerCase() ?? '';
  const variant = statusVariants[normalizedStatus] || statusVariants.inactive;

  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        variant,
        className
      )}
    >
      {status}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  className: PropTypes.string,
};
