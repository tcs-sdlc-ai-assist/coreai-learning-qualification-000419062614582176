import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { PolicyVersionTable } from '../components/policies/PolicyVersionTable';
import { getPolicyVersions } from '../services/policyService';

export default function PolicyVersionHistoryPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchVersions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPolicyVersions(id);
      setVersions(Array.isArray(res) ? res : res?.data ?? []);
    } catch (err) {
      setError(err?.message || 'Failed to load version history.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchVersions();
  }, [fetchVersions]);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/policies')}
            className="inline-flex items-center justify-center rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:ring-offset-1"
            aria-label="Back to policies"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              Version History
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              View all versions for this policy.
            </p>
          </div>
        </div>
        <Button variant="secondary" onClick={() => navigate('/policies')}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mr-1.5 h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Policies
        </Button>
      </div>

      {/* Content */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {!loading && error && (
        <Card>
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10 text-error"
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
            <p className="text-sm text-neutral-700" role="alert">{error}</p>
            <Button variant="primary" onClick={fetchVersions}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {!loading && !error && versions.length === 0 && (
        <EmptyState
          title="No versions found"
          description="This policy has no version history yet."
        />
      )}

      {!loading && !error && versions.length > 0 && (
        <Card>
          <PolicyVersionTable versions={versions} loading={false} />
        </Card>
      )}
    </div>
  );
}