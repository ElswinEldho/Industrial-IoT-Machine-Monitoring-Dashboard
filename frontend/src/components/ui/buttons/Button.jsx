import { cn } from '@/lib/utils/cn';
import { Spinner } from '@/components/ui/feedback/Spinner';

const variantClasses = {
  primary:
    'bg-[#2563EB] text-white border border-transparent font-semibold hover:bg-[#1D4ED8] focus-visible:ring-[#2563EB] disabled:bg-blue-400',
  secondary:
    'bg-white/75 backdrop-blur-sm text-[#1E293B] border border-[#CBD5E1] font-medium hover:bg-[#F1F5F9] hover:border-[#94A3B8] focus-visible:ring-[#2563EB] disabled:bg-white/50 disabled:text-[#6B7280]',
  destructive:
    'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] font-semibold hover:bg-[#FEE2E2] hover:border-[#FCA5A5] focus-visible:ring-[#DC2626] disabled:opacity-60',
  danger:
    'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] font-semibold hover:bg-[#FEE2E2] hover:border-[#FCA5A5] focus-visible:ring-[#DC2626] disabled:opacity-60',
  ghost:
    'bg-transparent text-[#374151] border border-transparent font-medium hover:bg-white/60 hover:text-[#111827] focus-visible:ring-[#2563EB] disabled:text-[#6B7280]',
  outline:
    'bg-white/75 backdrop-blur-sm text-[#1E293B] border border-[#CBD5E1] font-medium hover:bg-[#F1F5F9] hover:border-[#94A3B8] focus-visible:ring-[#2563EB] disabled:text-[#6B7280]',
};

const sizeClasses = {
  sm: 'h-[34px] px-3 text-[13px] gap-1.5',
  md: 'h-[38px] px-4 text-[14px] gap-2',
  lg: 'h-[42px] px-5 text-[14px] gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  onClick,
  type = 'button',
  className,
  children,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={loading}
      className={cn(
        'inline-flex items-center justify-center rounded-[9px] whitespace-nowrap',
        'transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant] ?? variantClasses.primary,
        sizeClasses[size] ?? sizeClasses.md,
        className
      )}
      {...props}
    >
      {loading ? (
        <Spinner size="sm" />
      ) : leftIcon ? (
        <span className="inline-flex shrink-0 items-center justify-center">{leftIcon}</span>
      ) : null}
      <span className="inline-flex items-center gap-2">{children}</span>
      {!loading && rightIcon && (
        <span className="inline-flex shrink-0 items-center justify-center">{rightIcon}</span>
      )}
    </button>
  );
}

export default Button;
