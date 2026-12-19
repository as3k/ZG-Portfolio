/**
 * Shared form field primitives for the contact-family islands. Ports the
 * per-form `Input`/`Textarea`/`Select`/`RadioGroup`/`Spinner` definitions
 * that the old Next components each declared inline
 * (`src/components/forms/*.js`); the Tailwind classes are unchanged.
 */
import {
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';

export interface Option {
  value: string;
  label: string;
}

/** Change events across every control the form fields render. */
export type FieldChangeEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;

interface FieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  disabled?: boolean;
}

function useFocusClass() {
  const [isFocused, setIsFocused] = useState(false);
  return {
    isFocused,
    focusHandlers: {
      onFocus: () => setIsFocused(true),
      onBlur: () => setIsFocused(false),
    },
  };
}

const labelClass = (isFocused: boolean) =>
  `text-microcopy-1-semibold transition-colors duration-200 ${isFocused ? 'text-zg-teal' : 'text-gray-200'}`;

const controlClass =
  'rounded-md px-4 py-2 text-body-1 focus:ring-2 focus:ring-zg-teal bg-zg-dark-1/50 border-none text-gray-200 transition-all duration-200 focus:bg-zg-dark-1/80 disabled:opacity-50 disabled:cursor-not-allowed';

export function Input({
  label,
  type = 'text',
  id,
  value,
  onChange,
  disabled,
  placeholder,
  ...inputProps
}: FieldProps & {
  type?: string;
  placeholder?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id' | 'type' | 'placeholder' | 'disabled' | 'name' | 'className'>) {
  const { isFocused, focusHandlers } = useFocusClass();
  return (
    <div className="form-control flex flex-col gap-1">
      <label htmlFor={id} className={labelClass(isFocused)}>
        {label}
      </label>
      <input
        className={controlClass}
        type={type}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        {...inputProps}
        {...focusHandlers}
      />
    </div>
  );
}

export function Textarea({ label, id, value, onChange, disabled, placeholder, ...inputProps }: FieldProps & {
  placeholder?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange' | 'id' | 'placeholder' | 'disabled' | 'name' | 'className'>) {
  const { isFocused, focusHandlers } = useFocusClass();
  return (
    <div className="form-control flex flex-col gap-1">
      <label htmlFor={id} className={labelClass(isFocused)}>
        {label}
      </label>
      <textarea
        className={`${controlClass} min-h-[120px]`}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        {...inputProps}
        {...focusHandlers}
      />
    </div>
  );
}

export function Select({ label, id, value, onChange, disabled, options }: FieldProps & { options: Option[] }) {
  const { isFocused, focusHandlers } = useFocusClass();
  return (
    <div className="form-control flex flex-col gap-1">
      <label htmlFor={id} className={labelClass(isFocused)}>
        {label}
      </label>
      <select
        className={controlClass}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        {...focusHandlers}
      >
        <option value="">Select…</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function RadioGroup({
  label,
  id,
  value,
  onChange,
  disabled,
  options,
}: Pick<FieldProps, 'label' | 'id' | 'value' | 'onChange' | 'disabled'> & { options: Option[] }) {
  return (
    <div className="form-control flex flex-col gap-2">
      <span className="text-microcopy-1-semibold text-gray-200">{label}</span>
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-md border transition-colors duration-200 ${
              value === opt.value
                ? 'border-zg-teal text-zg-teal bg-zg-teal/10'
                : 'border-gray-700 text-gray-400 hover:border-gray-500'
            }`}
          >
            <input
              type="radio"
              name={id}
              value={opt.value}
              checked={value === opt.value}
              onChange={onChange}
              disabled={disabled}
              className="sr-only"
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
}

export function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export function SubmitButton({ isSubmitting, children }: { isSubmitting: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="rounded-md text-white bg-zg-teal hover:bg-zg-coral active:scale-95 active:brightness-90 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-zg-teal transition-all duration-300 px-3 py-2 text-body-1-bold flex items-center justify-center gap-2"
    >
      {isSubmitting ? (
        <>
          <Spinner />
          Sending...
        </>
      ) : (
        children
      )}
    </button>
  );
}
