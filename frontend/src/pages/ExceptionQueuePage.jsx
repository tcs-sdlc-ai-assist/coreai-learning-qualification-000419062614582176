import { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../components/common/ToastProvider';
import { listExceptions, resolveException } from '../services/exceptionService';
import { ExceptionTable } from '../components/exceptions/ExceptionTable';
import { ExceptionDecisionModal } from '../components/exceptions/ExceptionDecisionModal';

/**
 * Filter tabs for exception states.
 */
const FILTER_TABS = [
  { key: 'All', label: 'All' },
  { key: 'Pending', label: 'Pending' },
  { key: 'Approved', label: 'Approved' },
  { key: 'Overridden', label: 'Overridden' },
  { key: 'Rejected', label: 'Rejected' },
];

/**
 * Tab style lookup map keyed by active state.
 */
const tabStyles = {
  active:
    'border-primary-600 text-primary-700 bg-primary-50 font-semibold',
  inactive:
    'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300',
};

/**
 * ExceptionQueuePage — fetches and displays the exception queue with
 * filtering, review modal, and toast notifications.
 */
export default function ExceptionQueuePage() {
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedExc, setSelectedExc] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { addToast } = useToast();

  const fetchExceptions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listExceptions();
      setExceptions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message ?? 'Failed to load exceptions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExceptions();
  }, [fetchExceptions]);

  const filteredExceptions =
    activeFilter === 'All'
      ? exceptions
      : exceptions.filter((exc) => exc.state === activeFilter);

  function handleReview(exception) {
    setSelectedExc(exception);
    setModalOpen(true);
  }

  function handleCloseModal() {
    setModalOpen(false);
    setSelectedExc(null);
  }

  async function handleSubmitDecision(decision) {
    setSubmitting(true);
    try {
      await resolveException(decision.exceptionId, {
        action: decision.action,
        justificationText: decision.justificationText,
      });
      addToast({
        type: 'success',
        message: `Exception ${decision.action.toLowerCase()}d successfully.`,
      });
      handleCloseModal();
      await fetchExceptions();
    } catch (err) {
      addToast({
        type: 'error',
        message: err?.message ?? 'Failed to submit decision.',
      });
      throw err;
    } finally {
      setSubmitting(false);
    }
  }

  /** Count badges per filter tab */
  function getCount(key) {
    if (key === 'All') return exceptions.length;
    return exceptions.filter((exc) => exc.state === key).length;
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Exception Queue</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Review and resolve flagged exceptions.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchExceptions}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 disabled:opacity-50"
          aria-label="Refresh exception list"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <nav aria-label="Exception state filters">
        <div className="flex gap-1 overflow-x-auto border-b border-neutral-200">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 ${
                  isActive ? tabStyles.active : tabStyles.inactive
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {tab.label}
                <span
                  className={`inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-xs font-medium ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'bg-neutral-100 text-neutral-500'
                  }`}
                >
                  {getCount(tab.key)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Content area */}
      {loading && exceptions.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <Card>
          <div className="flex flex-col items-center gap-4 py-12 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 text-error"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <p className="text-lg font-semibold text-neutral-900">
                Unable to load exceptions
              </p>
              <p className="mt-1 text-sm text-neutral-500" role="alert">
                {error}
              </p>
            </div>
            <button
              type="button"
              onClick={fetchExceptions}
              className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-card transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              Try Again
            </button>
          </div>
        </Card>
      ) : filteredExceptions.length === 0 ? (
        <EmptyState
          title={
            activeFilter === 'All'
              ? 'No exceptions yet'
              : `No ${activeFilter.toLowerCase()} exceptions`
          }
          description={
            activeFilter === 'All'
              ? 'When exceptions are flagged, they will appear here for review.'
              : `There are no exceptions with the "${activeFilter}" status.`
          }
        />
      ) : (
        <Card>
          <ExceptionTable
            exceptions={filteredExceptions}
            loading={loading}
            onReview={handleReview}
          />
        </Card>
      )}

      {/* Decision modal */}
      <ExceptionDecisionModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        exception={selectedExc}
        onSubmit={handleSubmitDecision}
        loading={submitting}
      />
    </div>
  );
}