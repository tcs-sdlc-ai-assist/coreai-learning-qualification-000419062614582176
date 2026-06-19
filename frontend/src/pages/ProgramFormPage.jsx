import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../components/common/ToastProvider';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { getProgram, createProgram, updateProgram } from '../services/programService';

const INITIAL_FORM = {
  name: '',
  targetAudience: '',
  dueDateLogic: '',
  status: 'active',
};

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

/**
 * Validate the program form and return an errors object.
 * @param {object} form - The form values.
 * @returns {object} errors - Keys are field names, values are error messages.
 */
function validate(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = 'Name is required.';
  } else if (form.name.trim().length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!form.targetAudience.trim()) {
    errors.targetAudience = 'Target audience is required.';
  } else if (form.targetAudience.trim().length > 100) {
    errors.targetAudience = 'Target audience must be 100 characters or fewer.';
  }

  if (!form.dueDateLogic.trim()) {
    errors.dueDateLogic = 'Due date logic is required.';
  } else if (form.dueDateLogic.trim().length > 100) {
    errors.dueDateLogic = 'Due date logic must be 100 characters or fewer.';
  }

  if (!form.status) {
    errors.status = 'Status is required.';
  }

  return errors;
}

export default function ProgramFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const isEdit = Boolean(id);

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;

    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const program = await getProgram(id);
        if (!cancelled) {
          setForm({
            name: program.name || '',
            targetAudience: program.targetAudience || '',
            dueDateLogic: program.dueDateLogic || '',
            status: program.status || 'active',
          });
        }
      } catch (err) {
        if (!cancelled) {
          setFetchError(err.message || 'Failed to load program.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const validationErrors = validate(form);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setSubmitting(true);
      try {
        const payload = {
          name: form.name.trim(),
          targetAudience: form.targetAudience.trim(),
          dueDateLogic: form.dueDateLogic.trim(),
          status: form.status,
        };

        if (isEdit) {
          await updateProgram(id, payload);
          addToast({ type: 'success', message: 'Program updated successfully.' });
        } else {
          await createProgram(payload);
          addToast({ type: 'success', message: 'Program created successfully.' });
        }

        navigate('/programs');
      } catch (err) {
        addToast({
          type: 'error',
          message: err.message || 'Failed to save program.',
        });
      } finally {
        setSubmitting(false);
      }
    },
    [form, isEdit, id, navigate, addToast]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <div className="p-6 text-center">
            <p className="text-error font-medium">{fetchError}</p>
            <Button
              variant="primary"
              className="mt-4"
              onClick={() => navigate('/programs')}
            >
              Back to Programs
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">
          {isEdit ? 'Edit Program' : 'Create Program'}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          {isEdit
            ? 'Update the program details below.'
            : 'Fill in the details to create a new program.'}
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          <FormField
            label="Name"
            name="name"
            id="program-name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter program name"
            required
            maxLength={100}
            error={errors.name}
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'program-name-error' : undefined}
          />

          <FormField
            label="Target Audience"
            name="targetAudience"
            id="program-target-audience"
            value={form.targetAudience}
            onChange={handleChange}
            placeholder="Enter target audience"
            required
            maxLength={100}
            error={errors.targetAudience}
            aria-required="true"
            aria-invalid={Boolean(errors.targetAudience)}
            aria-describedby={
              errors.targetAudience ? 'program-target-audience-error' : undefined
            }
          />

          <FormField
            label="Due Date Logic"
            name="dueDateLogic"
            id="program-due-date-logic"
            value={form.dueDateLogic}
            onChange={handleChange}
            placeholder="Enter due date logic"
            required
            maxLength={100}
            error={errors.dueDateLogic}
            aria-required="true"
            aria-invalid={Boolean(errors.dueDateLogic)}
            aria-describedby={
              errors.dueDateLogic ? 'program-due-date-logic-error' : undefined
            }
          />

          <FormField
            label="Status"
            name="status"
            id="program-status"
            type="select"
            value={form.status}
            onChange={handleChange}
            options={STATUS_OPTIONS}
            required
            error={errors.status}
            aria-required="true"
            aria-invalid={Boolean(errors.status)}
            aria-describedby={errors.status ? 'program-status-error' : undefined}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/programs')}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
              loading={submitting}
            >
              {submitting
                ? 'Saving…'
                : isEdit
                  ? 'Update Program'
                  : 'Create Program'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}