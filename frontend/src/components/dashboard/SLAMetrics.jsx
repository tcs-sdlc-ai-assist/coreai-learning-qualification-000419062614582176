import PropTypes from 'prop-types';
import { KPICard } from './KPICard';

const ClockIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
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
);

const AlertTriangleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

export const SLAMetrics = ({ metrics }) => {
  const { avgResolutionHours, overdueCount, totalResolved } = metrics;

  const resolutionTrend = avgResolutionHours <= 24 ? 'up' : avgResolutionHours >= 48 ? 'down' : 'neutral';
  const overdueTrend = overdueCount === 0 ? 'up' : 'down';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <KPICard
        title="Avg Resolution Time"
        value={`${avgResolutionHours}h`}
        trend={resolutionTrend}
        trendValue={avgResolutionHours <= 24 ? 'Within SLA' : 'Exceeds SLA'}
        icon={<ClockIcon />}
      />
      <KPICard
        title="Overdue Exceptions"
        value={overdueCount}
        trend={overdueTrend}
        trendValue={overdueCount === 0 ? 'All clear' : `${overdueCount} pending`}
        icon={<AlertTriangleIcon />}
      />
      <KPICard
        title="Total Resolved"
        value={totalResolved}
        trend="up"
        trendValue="Lifetime"
        icon={<CheckCircleIcon />}
      />
    </div>
  );
};

SLAMetrics.propTypes = {
  metrics: PropTypes.shape({
    avgResolutionHours: PropTypes.number.isRequired,
    overdueCount: PropTypes.number.isRequired,
    totalResolved: PropTypes.number.isRequired,
  }).isRequired,
};
