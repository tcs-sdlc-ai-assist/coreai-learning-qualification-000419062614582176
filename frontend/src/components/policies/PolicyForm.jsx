import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { FormField } from '../common/FormField';
import { Button } from '../common/Button';

function validate(values) {
  const errors = {};

  if (!values.programId) {
    errors.programId = 'Program is required.';
  }

  if (values.minimumScore === '' || values.minimumScore === null || values.minimumScore === undefined) {
    errors.minimumScore = 'Minimum score is required.';
  } else {
    const score = Number(values.minimumScore);
    if (Number.isNaN(score) || score < 0 || score > 100) {
      errors.minimumScore = 'Score must be between 0 and 100.';
    }
  }

  if (!values.retakeLogic || !values.retakeLogic.trim()) {
    errors.retakeLogic = 'Retake logic is required.';
  }

  return errors;
}

export function PolicyForm({ policy, programs, onSubmit, loading }) {
  const isEdit = Boolean(policy);

  const [values, setValues] = useState({
    programId: '',
    minimumScore: '',
    retakeLogic: '',
    exemptions: [],
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (policy) {
      setValues({
        programId: policy.programId ?? policy.Program?.id ?? '',
        minimumScore: policy.minimumScore ?? '',
        retakeLogic: policy.retakeLogic ?? '',
        exemptions: Array.isArray(policy.exemptions) ? [...policy.exemptions] : [],
      });
    }
  }, [policy]);

  const handleChange = useCallback((field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const handleBlur = useCallback((field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const handleAddExemption = useCallback(() => {
    setValues((prev) => ({
      ...prev,
      exemptions: [...prev.exemptions, ''],
    }));
  }, []);

  const handleRemoveExemption = useCallback((index) => {
    setValues((prev) => ({
      ...prev,
      exemptions: prev.exemptions.filter((_, i) => i !== index),
    }));
  }, []);

  const handleExemptionChange = useCallback((index, value) => {
    setValues((prev) => {
      const updated = [...prev.exemptions];
      updated[index] = value;
      return { ...prev, exemptions: updated };
    });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const allTouched = { programId: true, minimumScore: true, retakeLogic: true };
    setTouched(allTouched);

    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    onSubmit({
      programId: values.programId,
      minimumScore: Number(values.minimumScore),
      retakeLogic: values.retakeLogic.trim(),
      exemptions: values.exemptions.filter((ex) => ex.trim() !== ''),
    });
  };

  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      setErrors(validate(values));
    }
  }, [values, touched]);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormField
        label="Program"
        htmlFor="policy-programId"
        error={touched.programId ? errors.programId : undefined}
        required
      >
        <select
          id="policy-programId"
          value={values.programId}
          onChange={(e) => handleChange('programId', e.target.value)}
          onBlur={() => handleBlur('programId')}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          aria-required="true"
          aria-invalid={touched.programId && errors.programId ? 'true' : undefined}
          aria-describedby={touched.programId && errors.programId ? 'policy-programId-error' : undefined}
          disabled={isEdit}
        >
          <option value="">Select a program…</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        label="Minimum Score"
        htmlFor="policy-minimumScore"
        error={touched.minimumScore ? errors.minimumScore : undefined}
        required
      >
        <input
          id="policy-minimumScore"
          type="number"
          min={0}
          max={100}
          step={1}
          value={values.minimumScore}
          onChange={(e) => handleChange('minimumScore', e.target.value)}
          onBlur={() => handleBlur('minimumScore')}
          placeholder="0 – 100"
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          aria-required="true"
          aria-invalid={touched.minimumScore && errors.minimumScore ? 'true' : undefined}
          aria-describedby={touched.minimumScore && errors.minimumScore ? 'policy-minimumScore-error' : undefined}
        />
      </FormField>

      <FormField
        label="Retake Logic"
        htmlFor="policy-retakeLogic"
        error={touched.retakeLogic ? errors.retakeLogic : undefined}
        required
      >
        <textarea
          id="policy-retakeLogic"
          rows={3}
          value={values.retakeLogic}
          onChange={(e) => handleChange('retakeLogic', e.target.value)}
          onBlur={() => handleBlur('retakeLogic')}
          placeholder="Describe the retake logic…"
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          aria-required="true"
          aria-invalid={touched.retakeLogic && errors.retakeLogic ? 'true' : undefined}
          aria-describedby={touched.retakeLogic && errors.retakeLogic ? 'policy-retakeLogic-error' : undefined}
        />
      </FormField>

      {/* Exemptions — dynamic array */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-neutral-700">
            Exemptions
          </label>
          <button
            type="button"
            onClick={handleAddExemption}
            className="inline-flex items-center gap-1 rounded-lg border border-primary-300 bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-700 transition hover:bg-primary-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:ring-offset-1"
            aria-label="Add exemption"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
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
            Add
          </button>
        </div>

        {values.exemptions.length === 0 && (
          <p className="text-sm text-neutral-500 italic">No exemptions added.</p>
        )}

        {values.exemptions.map((exemption, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={exemption}
              onChange={(e) => handleExemptionChange(index, e.target.value)}
              placeholder={`Exemption ${index + 1}`}
              className="flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              aria-label={`Exemption ${index + 1}`}
            />
            <button
              type="button"
              onClick={() => handleRemoveExemption(index)}
              className="inline-flex items-center justify-center rounded-lg border border-error/30 bg-error/5 p-2 text-error transition hover:bg-error/10 focus:outline-none focus:ring-2 focus:ring-error/20 focus:ring-offset-1"
              aria-label={`Remove exemption ${index + 1}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Form actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-neutral-200">
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? (
            <>
              <svg
                className="mr-2 h-4 w-4 animate-spin"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Saving…
            </>
          ) : (
            <>{isEdit ? 'Update Policy' : 'Create Policy'}</>
          )}
        </Button>
        <Button type="reset" variant="secondary" disabled={loading} onClick={() => {
          if (policy) {
            setValues({
              programId: policy.programId ?? policy.Program?.id ?? '',
              minimumScore: policy.minimumScore ?? '',
              retakeLogic: policy.retakeLogic ?? '',
              exemptions: Array.isArray(policy.exemptions) ? [...policy.exemptions] : [],
            });
          } else {
            setValues({ programId: '', minimumScore: '', retakeLogic: '', exemptions: [] });
          }
          setErrors({});
          setTouched({});
        }}>
          Reset
        </Button>
      </div>
    </form>
  );
}

PolicyForm.propTypes = {
  policy: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    programId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    minimumScore: PropTypes.number,
    retakeLogic: PropTypes.string,
    exemptions: PropTypes.arrayOf(PropTypes.string),
    Program: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      name: PropTypes.string,
    }),
  }),
  programs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

PolicyForm.defaultProps = {
  policy: null,
  loading: false,
};