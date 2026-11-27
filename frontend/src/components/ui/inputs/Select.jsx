'use client';

import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Label } from '@/components/ui/typography/Label';
import { HelperText } from '@/components/ui/typography/HelperText';
import { ErrorText } from '@/components/ui/typography/ErrorText';

/**
 * @param {{
 *   label?: string,
 *   name: string,
 *   id?: string,
 *   value?: string,
 *   onChange?: Function,
 *   options: Array<{value: string, label: string}>,
 *   placeholder?: string,
 *   error?: string,
 *   disabled?: boolean,
 *   required?: boolean,
 *   helperText?: string,
 *   className?: string
 * }} props
 */
export function Select({
  label,
  name,
  id,
  value,
  onChange,
  options = [],
  placeholder,
  error,
  disabled = false,
  required = false,
  helperText,
  className,
  ...props
}) {
  const inputId = id ?? name;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <Label htmlFor={inputId} required={required} className="mb-1.5">
          {label}
        </Label>
      )}
      <div className="relative">
        <select
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          aria-describedby={[helperId, errorId].filter(Boolean).join(' ') || undefined}
          aria-invalid={!!error}
          className={cn(
            'glass-control block w-full appearance-none rounded-xl px-3 py-2 pr-10 text-sm text-[#111827]',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600',
            'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-[#6B7280]',
            error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[#4B5563]">
          <ChevronDown className="h-4 w-4" />
        </div>
      </div>
      {helperText && !error && <HelperText id={helperId}>{helperText}</HelperText>}
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
}

export default Select;

