import { useState, useEffect, useId } from 'react';
import PropTypes from 'prop-types';
import { Modal } from '../common/Modal';
import { FormField } from '../common/FormField';
import { Button } from '../common/Button';
import { StatusBadge } from '../common/StatusBadge';

/**
 * Maps action values to display labels.
 */
const actionOptions = [
  { value: 'Approve', label: 'Approve' },
  { value: 'Override', label: 'Override' },
  { value: 'Reject', label: 'Reject' },
];

/**
 * Maps confidence levels to StatusBadge variants.
 */
const confidenceVariantMap = {
  high: 'success',
  medium: 'warning',
  low: 'error',
};

/**
 * Maps exception states to StatusBadge variants.
 */
const stateVariantMap = {
  Pending: 'warning',
  Approved: 'success',
  Overridden: 'info',
  Rejected: 'error',
};

/**
 * ExceptionDecisionModal renders a modal for reviewing and deciding on an exception.
 */
export function ExceptionDecisionModal({ isOpen, onClose, exception, onSubmit, loading }) {
  const [action, setAction] = useState('');
  const [justificationText, setJustificationText] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const justificationId = useId();
  const justificationErrorId = useId();
  const actionGroupId = useId();

  useEffect(() => {
    if (isOpen) {
      setAction('');
      setJustificationText('');
      setErrors({});
      setSubmitError('');
    }
  }, [isOpen]);

  function validate() {
    const newErrors = {};

    if (!action) {
      newErrors.action = 'Please select an action.';
    }

    if (action === 'Override' && !justificationText.trim()) {
      newErrors.justificationText = 'Justification is required when overriding.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    try {
      await onSubmit({
        exceptionId: exception?.id,
        action,
        justificationText: justificationText.trim() || undefined,
      });
    } catch (err) {
      setSubmitError(err?.message ?? 'Failed to submit decision. Please try again.');
    }
  }

  if (!exception) return null;

  const evidenceRef = exception.Evidence?.employeeRef ?? '—';
  const confidence = exception.confidence ?? 'low';
  const state = exception.state ?? 'Pending';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Review Exception">
      <form onSubmit={handleSubmit} noValidate>
        {/* Exception details */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-neutral-50 px-4 py-3">
            <span className="text-sm font-medium text-neutral-600">Evidence Ref</span>
            <span className="text-sm font-semibold text-neutral-900">{evidenceRef}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-neutral-50 px-4 py-3">
            <span className="text-sm font-medium text-neutral-600">Confidence</span>
            <StatusBadge
              variant={confidenceVariantMap[confidence] ?? 'warning'}
              label={confidence.charAt(0).toUpperCase() + confidence.slice(1)}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg bg-neutral-50 px-4 py-3">
            <span className="text-sm font-medium text-neutral-600">Current State</span>
            <StatusBadge
              variant={stateVariantMap[state] ?? 'warning'}
              label={state}
            />
          </div>
        </div>

        {/* Action selection */}
        <fieldset className="mb-5">
          <legend className="mb-2 text-sm font-semibold text-neutral-800" id={actionGroupId}>
            Decision
            <span className="ml-1 text-error" aria-hidden="true">*</span>
          </legend>
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-4" role="radiogroup" aria-labelledby={actionGroupId}>
            {actionOptions.map((opt) => (
              <label
                key={opt.value}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors
                  ${action === opt.value
                    ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-200'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                  }
                  focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-1`}
              >
                <input
                  type="radio"
                  name="exceptionAction"
                  value={opt.value}
                  checked={action === opt.value}
                  onChange={(e) => {
                    setAction(e.target.value);
                    setErrors((prev) => ({ ...prev, action: undefined }));
                  }}
                  className="sr-only"
                  aria-required="true"
                />
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors
                    ${action === opt.value ? 'border-primary-600' : 'border-neutral-300'}`}
                  aria-hidden="true"
                >
                  {action === opt.value && (
                    <span className="h-2 w-2 rounded-full bg-primary-600" />
                  )}
                </span>
                {opt.label}
              </label>
            ))}
          </div>
          {errors.action && (
            <p className="mt-1.5 text-xs text-error" role="alert">
              {errors.action}
            </p>
          )}
        </fieldset>

        {/* Justification textarea */}
        <div className="mb-5">
          <FormField
            label="Justification"
            htmlFor={justificationId}
            required={action === 'Override'}
            error={errors.justificationText}
          >
            <textarea
              id={justificationId}
              value={justificationText}
              onChange={(e) => {
                setJustificationText(e.target.value);
                if (errors.justificationText) {
                  setErrors((prev) => ({ ...prev, justificationText: undefined }));
                }
              }}
              rows={4}
              placeholder={
                action === 'Override'
                  ? 'Provide justification for overriding this exception…'
                  : 'Optional notes…'
              }
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              aria-required={action === 'Override' ? 'true' : 'false'}
              aria-invalid={errors.justificationText ? 'true' : 'false'}
              aria-describedby={errors.justificationText ? justificationErrorId : undefined}
            />
          </FormField>
        </div>

        {/* Submit error */}
        {submitError && (
          <div
            className="mb-4 rounded-lg bg-error/10 px-4 py-3 text-sm text-error"
            role="alert"
          >
            <div className="flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 flex-shrink-0"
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
              {submitError}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-neutral-100 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={loading || !action}
            loading={loading}
          >
            {loading ? 'Submitting…' : 'Submit Decision'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

ExceptionDecisionModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  exception: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    Evidence: PropTypes.shape({
      employeeRef: PropTypes.string,
    }),
    confidence: PropTypes.string,
    state: PropTypes.string,
  }),
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

ExceptionDecisionModal.defaultProps = {
  exception: null,
  loading: false,
};