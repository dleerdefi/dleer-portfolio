import React, { useId } from 'react';

// The choice fields beside FormField (components/ui/FormField.tsx): a select, a group of
// checkboxes and one checkbox. Same label, required mark and announced error as FormField; the
// look is in app/styles/17-services.css (.choice-*). Every box is a 44 px row on phones.

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <div id={id} className="choice-error" role="alert" aria-live="polite">
      <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
          clipRule="evenodd"
        />
      </svg>
      <span>{error}</span>
    </div>
  );
}

const Required = () => (
  <span className="choice-required" aria-label="required">
    *
  </span>
);

export function SelectField({
  label,
  value,
  options,
  onChange,
  error,
  required = false,
  disabled = false,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="choice-field">
      <label htmlFor={id} className="choice-label">
        {label}
        {required && <Required />}
      </label>
      <select
        id={id}
        className="choice-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        <option value="" disabled>
          Choose one
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

export function CheckboxGroup({
  label,
  hint,
  values,
  options,
  onChange,
  error,
  required = false,
  disabled = false,
}: {
  label: string;
  hint?: string;
  values: string[];
  options: readonly string[];
  onChange: (values: string[]) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  const toggle = (option: string, on: boolean) =>
    onChange(on ? options.filter((o) => o === option || values.includes(o)) : values.filter((v) => v !== option));
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className="choice-field" aria-invalid={!!error} aria-describedby={describedBy} disabled={disabled}>
      <legend className="choice-label">
        {label}
        {required && <Required />}
      </legend>
      {hint && (
        <p id={`${id}-hint`} className="choice-hint">
          {hint}
        </p>
      )}
      <div className="choice-grid">
        {options.map((o) => (
          <label key={o} className="choice-box">
            <input type="checkbox" checked={values.includes(o)} onChange={(e) => toggle(o, e.target.checked)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`} error={error} />
    </fieldset>
  );
}

export function Checkbox({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="choice-field">
      <label className="choice-box">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
        <span>{label}</span>
      </label>
    </div>
  );
}
