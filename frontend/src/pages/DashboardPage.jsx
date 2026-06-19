import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getComplianceStats, getExceptionPatterns } from '../services/statsService';
import { Card } from '../components/common/Card';
import { Alert } from '../components/common/Alert';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { KPICard } from '../components/dashboard/KPICard';
import { ComplianceDonutChart } from '../components/dashboard/ComplianceDonutChart';
import { ExceptionTrendsBarChart } from '../components/dashboard/ExceptionTrendsBarChart';
import { OverdueTable } from '../components/dashboard/OverdueTable';
import { SLAMetrics } from '../components/dashboard/SLAMetrics';

/* ── SVG icon helpers (stroke-based, 24×24, aria-hidden) ── */

const ProgramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" />
    <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
  </svg>
);

const ShieldIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const AlertIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const ClipboardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
  </svg>
);

const TrendingIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const InboxIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z" />
  </svg>
);

/* ── Loading skeleton ── */

const SkeletonCard = () => (
  <Card className="p-5">
    <div className="animate-pulse space-y-3">
      <div className="h-3 w-24 rounded bg-neutral-200" />
      <div className="h-8 w-16 rounded bg-neutral-200" />
      <div className="h-3 w-20 rounded bg-neutral-200" />
    </div>
  </Card>
);

const LoadingSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="p-6">
        <div className="animate-pulse h-64 rounded bg-neutral-200" />
      </Card>
      <Card className="p-6">
        <div className="animate-pulse h-64 rounded bg-neutral-200" />
      </Card>
    </div>
  </div>
);

/* ── Role-based dashboard views ── */

const ManagerDashboard = ({ stats }) => {
  const complianceData = [
    { name: 'Compliant', value: stats.compliantCount ?? 0, color: 'var(--color-success, #22c55e)' },
    { name: 'Warning', value: stats.warningCount ?? 0, color: 'var(--color-warning, #f59e0b)' },
    { name: 'Non-Compliant', value: stats.nonCompliantCount ?? 0, color: 'var(--color-error, #ef4444)' },
  ];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Programs"
          value={stats.totalPrograms ?? 0}
          trend="neutral"
          icon={<ProgramIcon />}
        />
        <KPICard
          title="Compliance Rate"
          value={`${stats.compliancePercent ?? 0}%`}
          trend={stats.compliancePercent >= 90 ? 'up' : 'down'}
          trendValue={stats.compliancePercent >= 90 ? 'On track' : 'Needs attention'}
          icon={<ShieldIcon />}
        />
        <KPICard
          title="Overdue Count"
          value={stats.overdueCount ?? 0}
          trend={stats.overdueCount === 0 ? 'up' : 'down'}
          trendValue={stats.overdueCount === 0 ? 'All clear' : `${stats.overdueCount} overdue`}
          icon={<AlertIcon />}
        />
        <KPICard
          title="Pending Exceptions"
          value={stats.pendingExceptions ?? 0}
          trend="neutral"
          trendValue="Awaiting review"
          icon={<ClipboardIcon />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Compliance Overview</h3>
          <ComplianceDonutChart data={complianceData} />
          <div className="mt-4 flex flex-wrap justify-center gap-4">
            {complianceData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-sm text-neutral-600">
                <span
                  className="inline-block h-3 w-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                {item.name}: {item.value}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Overdue Items</h3>
          {stats.overdueItems && stats.overdueItems.length > 0 ? (
            <OverdueTable data={stats.overdueItems} />
          ) : (
            <EmptyState
              title="No Overdue Items"
              description="All programs are up to date."
            />
          )}
        </Card>
      </div>
    </>
  );
};

const QualificationsDashboard = ({ stats, patterns }) => {
  const recentExceptions = stats.recentExceptions ?? [];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Pending Reviews"
          value={stats.pendingReviews ?? 0}
          trend={stats.pendingReviews > 10 ? 'down' : 'up'}
          trendValue={stats.pendingReviews > 10 ? 'High volume' : 'Manageable'}
          icon={<ClipboardIcon />}
        />
        <KPICard
          title="Exception Trends"
          value={stats.exceptionTrendLabel ?? 'Stable'}
          trend={stats.exceptionTrendDirection ?? 'neutral'}
          trendValue={stats.exceptionTrendValue ?? ''}
          icon={<TrendingIcon />}
        />
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Exception Trends</h3>
        {patterns && patterns.length > 0 ? (
          <ExceptionTrendsBarChart data={patterns} />
        ) : (
          <EmptyState
            title="No Trend Data"
            description="Exception trend data will appear here once available."
          />
        )}
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Recent Exceptions</h3>
        {recentExceptions.length > 0 ? (
          <ul className="divide-y divide-neutral-100" role="list">
            {recentExceptions.map((exception) => (
              <li key={exception.id} className="flex items-center justify-between py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-neutral-900 truncate">
                    {exception.programName}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {exception.employee} &middot; {exception.date}
                  </p>
                </div>
                <StatusBadge status={exception.status} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No Recent Exceptions"
            description="No exceptions have been filed recently."
          />
        )}
      </Card>
    </>
  );
};

const SharedServicesDashboard = ({ stats }) => {
  const slaMetrics = {
    avgResolutionHours: stats.avgResolutionHours ?? 0,
    overdueCount: stats.overdueCount ?? 0,
    totalResolved: stats.totalResolved ?? 0,
  };

  return (
    <>
      <SLAMetrics metrics={slaMetrics} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Backlog Count"
          value={stats.backlogCount ?? 0}
          trend={stats.backlogCount > 20 ? 'down' : 'up'}
          trendValue={stats.backlogCount > 20 ? 'High backlog' : 'Under control'}
          icon={<InboxIcon />}
        />
      </div>
    </>
  );
};

/* ── Role resolver ── */

const roleViewMap = {
  Manager: ManagerDashboard,
  Sponsor: ManagerDashboard,
  Qualifications: QualificationsDashboard,
  SharedServices: SharedServicesDashboard,
};

/* ── Main page component ── */

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [patterns, setPatterns] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, patternsData] = await Promise.all([
        getComplianceStats(),
        getExceptionPatterns(),
      ]);
      setStats(statsData);
      setPatterns(patternsData);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const userRole = user?.role ?? 'Manager';
  const greeting = user?.name ? `Welcome back, ${user.name}` : 'Dashboard';

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-500">Loading your dashboard...</p>
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        </div>
        <Alert variant="error" title="Error Loading Dashboard">
          {error}
        </Alert>
        <div className="flex justify-center">
          <button
            type="button"
            onClick={fetchData}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-card transition-colors duration-150 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="23 4 23 10 17 10" />
              <polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
            </svg>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        </div>
        <EmptyState
          title="No Data Available"
          description="Dashboard data is not available at this time. Please check back later."
        />
      </div>
    );
  }

  const RoleView = roleViewMap[userRole] ?? ManagerDashboard;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">{greeting}</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Here&apos;s an overview of your compliance dashboard.
        </p>
      </div>

      <div aria-live="polite" className="space-y-6">
        <RoleView stats={stats} patterns={patterns} />
      </div>
    </div>
  );
};

export default DashboardPage;
