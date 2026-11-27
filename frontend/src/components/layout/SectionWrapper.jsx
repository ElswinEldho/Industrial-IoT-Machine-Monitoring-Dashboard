import { cn } from '@/lib/utils/cn';

/**
 * Section wrapper with titled layout.
 * @param {{
 *   title?: string,
 *   description?: string,
 *   actions?: React.ReactNode,
 *   className?: string,
 *   children: React.ReactNode
 * }} props
 */
export function SectionWrapper({ title, description, actions, className, children }) {
  return (
    <section className={cn('space-y-4', className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            {title && <h2 className="text-lg sm:text-xl font-semibold text-[#111827]">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-[#4B5563]">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div>{children}</div>
    </section>
  );
}

export default SectionWrapper;

