import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/common/ToastProvider';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { ProgramTable } from '../components/programs/ProgramTable';
import { listPrograms, deleteProgram } from '../services/programService';

const PlusIcon = () => (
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
    className="w-5 h-5"
  >
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

export default function ProgramListPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listPrograms();
      setPrograms(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load programs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const handleEdit = useCallback(
    (program) => {
      navigate(`/programs/${program.id}/edit`);
    },
    [navigate]
  );

  const handleArchive = useCallback(
    async (programId) => {
      try {
        await deleteProgram(programId);
        setPrograms((prev) => prev.filter((p) => p.id !== programId));
        addToast({
          type: 'success',
          message: 'Program archived successfully.',
        });
      } catch (err) {
        addToast({
          type: 'error',
          message: err.message || 'Failed to archive program.',
        });
      }
    },
    [addToast]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="Error loading programs"
        description={error}
        action={
          <Button variant="primary" onClick={fetchPrograms}>
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Programs</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage your organization&apos;s programs and their configurations.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => navigate('/programs/new')}
          aria-label="Add new program"
        >
          <PlusIcon />
          <span className="ml-1">Add Program</span>
        </Button>
      </div>

      {programs.length === 0 ? (
        <EmptyState
          title="No programs yet"
          description="Create your first program to get started."
          action={
            <Button variant="primary" onClick={() => navigate('/programs/new')}>
              <PlusIcon />
              <span className="ml-1">Add Program</span>
            </Button>
          }
        />
      ) : (
        <ProgramTable
          programs={programs}
          loading={false}
          onEdit={handleEdit}
          onArchive={handleArchive}
        />
      )}
    </div>
  );
}