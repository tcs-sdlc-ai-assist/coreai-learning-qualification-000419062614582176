import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useToast } from '../components/common/ToastProvider';
import { PolicyForm } from '../components/policies/PolicyForm';
import { getPolicy, createPolicy, updatePolicy } from '../services/policyService';
import { listPrograms } from '../services/programService';

export default function PolicyFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { addToast } = useToast();

  const isEdit = Boolean(id);

  const [policy, setPolicy] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setPageLoading(true);
    setError(null);
    try {
      const promises = [listPrograms()];
      if (isEdit) {
        promises.push(getPolicy(id));
      }
      const results = await Promise.all(promises);

      const programsData = Array.isArray(results[0]) ? results[0] : results[0]?.data ?? [];
      setPrograms(programsData);

      if (isEdit && results[1]) {
        const policyData = results[1]?.data ?? results[1];
        setPolicy(policyData);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load data.');
    } finally {
      setPageLoading(false);
    }
  }, [id, isEdit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (values) => {
    setSubmitLoading(true);
    try {
      if (isEdit) {
        await updatePolicy(id, values);
        addToast({ type: 'success', message: 'Policy updated successfully.' });
      } else {
        await createPolicy(values);
        addToast({ type: 'success', message: 'Policy created successfully.' });
      }
      navigate('/policies');
    } catch (err) {
      addToast({
        type: 'error',
        message: err?.message || 'Failed to save policy.',
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  if (pageLoading) {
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
            {isEdit ? 'Edit Policy' : 'Create Policy'}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {isEdit
              ? 'Update the policy details below.'
              : 'Fill in the details to create a new policy.'}
          </p>
        </div>
      </div>

      {/* Form card */}
      <Card>
        <div className="p-6">
          <PolicyForm
            policy={isEdit ? policy : null}
            programs={programs}
            onSubmit={handleSubmit}
            loading={submitLoading}
          />
        </div>
      </Card>
    </div>
  );
}