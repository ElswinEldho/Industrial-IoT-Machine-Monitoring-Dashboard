'use client';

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
 *   error?: string,
 *   placeholder?: string,
 *   disabled?: boolean,
 *   required?: boolean,
 *   helperText?: string,
 *   leftIcon?: React.ReactNode,
 *   rightIcon?: React.ReactNode,
 *   type?: string,
 *   className?: string
 * }} props
 */
export function TextInput({
  label,
  name,
  id,
  value,
  onChange,
  error,
  placeholder,
  disabled = false,
  required = false,
  helperText,
  leftIcon,
  rightIcon,
  type = 'text',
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
        {leftIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#4B5563]">
            {leftIcon}
          </div>
        )}
        <input
          type={type}
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          aria-describedby={[helperId, errorId].filter(Boolean).join(' ') || undefined}
          aria-invalid={!!error}
          className={cn(
            'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#111827]',
            'placeholder:text-[#64748B]',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600',
            'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-[#6B7280]',
            error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-[#CBD5E1]',
            leftIcon ? 'pl-10' : '',
            rightIcon ? 'pr-10' : ''
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#4B5563]">
            {rightIcon}
          </div>
        )}
      </div>
      {helperText && !error && <HelperText id={helperId}>{helperText}</HelperText>}
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
}

export default TextInput;

