import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { PolicyTable } from '../components/policies/PolicyTable';
import { listPolicies } from '../services/policyService';
import { listPrograms } from '../services/programService';

export default function PolicyListPage() {
  const navigate = useNavigate();

  const [policies, setPolicies] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [programFilter, setProgramFilter] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [policiesRes, programsRes] = await Promise.all([
        listPolicies(),
        listPrograms(),
      ]);
      setPolicies(Array.isArray(policiesRes) ? policiesRes : policiesRes?.data ?? []);
      setPrograms(Array.isArray(programsRes) ? programsRes : programsRes?.data ?? []);
    } catch (err) {
      setError(err?.message || 'Failed to load policies.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAction = useCallback(
    (id, action) => {
      if (action === 'edit') {
        navigate(`/policies/${id}/edit`);
      } else if (action === 'versions') {
        navigate(`/policies/${id}/versions`);
      }
    },
    [navigate]
  );

  const filteredPolicies = programFilter
    ? policies.filter(
        (p) => String(p.programId ?? p.Program?.id) === String(programFilter)
      )
    : policies;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl py-12">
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
            <Button variant="primary" onClick={fetchData}>
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Policies</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage compliance policies for your programs.
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/policies/new')}>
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
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Policy
        </Button>
      </div>

      {/* Filter bar */}
      {programs.length > 0 && (
        <div className="flex items-center gap-3">
          <label
            htmlFor="policy-program-filter"
            className="text-sm font-medium text-neutral-700"
          >
            Filter by Program:
          </label>
          <select
            id="policy-program-filter"
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          >
            <option value="">All Programs</option>
            {programs.map((prog) => (
              <option key={prog.id} value={prog.id}>
                {prog.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Table or empty state */}
      {filteredPolicies.length === 0 && !loading ? (
        <EmptyState
          title="No policies found"
          description={
            programFilter
              ? 'No policies match the selected program filter.'
              : 'Create your first policy to get started.'
          }
        />
      ) : (
        <Card>
          <PolicyTable
            policies={filteredPolicies}
            loading={loading}
            onEdit={handleAction}
          />
        </Card>
      )}
    </div>
  );
}