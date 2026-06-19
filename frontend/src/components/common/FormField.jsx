import PropTypes from 'prop-types';
import clsx from 'clsx';

export function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  options,
  rows,
  placeholder,
  disabled = false,
}) {
  const inputId = `field-${name}`;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(error);

  const sharedProps = {
    id: inputId,
    name,
    value,
    onChange,
    disabled,
    placeholder,
    'aria-required': required || undefined,
    'aria-invalid': hasError || undefined,
    'aria-describedby': hasError ? errorId : undefined,
  };

  const inputClasses = clsx(
    'w-full rounded-md border bg-white px-3 py-2 text-sm text-neutral-900',
    'placeholder-neutral-400 shadow-sm transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-primary-500/20',
    hasError
      ? 'border-error focus:border-error'
      : 'border-neutral-300 focus:border-primary-500',
    disabled && 'bg-neutral-50 cursor-not-allowed opacity-60'
  );

  const renderInput = () => {
    if (type === 'select') {
      return (
        <select {...sharedProps} className={inputClasses}>
          <option value="">{placeholder || 'Select...'}</option>
          {options?.map((opt) => {
            const optValue = typeof opt === 'object' ? opt.value : opt;
            const optLabel = typeof opt === 'object' ? opt.label : opt;
            return (
              <option key={optValue} value={optValue}>
                {optLabel}
              </option>
            );
          })}
        </select>
      );
    }

    if (type === 'textarea') {
      return (
        <textarea
          {...sharedProps}
          rows={rows || 4}
          className={inputClasses}
        />
      );
    }

    return (
      <input
        {...sharedProps}
        type={type}
        className={inputClasses}
      />
    );
  };

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-neutral-700"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-error" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {renderInput()}
      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-error mt-1"
        >
          {error}
        </p>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  type: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  error: PropTypes.string,
  required: PropTypes.bool,
  options: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      }),
    ])
  ),
  rows: PropTypes.number,
  placeholder: PropTypes.string,
  disabled: PropTypes.bool,
};
