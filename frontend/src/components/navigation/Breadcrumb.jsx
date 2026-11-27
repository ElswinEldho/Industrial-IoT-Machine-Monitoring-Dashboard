import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export function Breadcrumb({ items = [], className }) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center space-x-2 text-sm text-[#4B5563]', className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <div key={idx} className="flex items-center space-x-2">
            {idx > 0 && <ChevronRight className="h-4 w-4 text-[#64748B] shrink-0" />}
            {item.href && !isLast ? (
              <Link to={item.href} className="hover:text-[#111827] font-medium transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-semibold text-[#111827]' : ''}>{item.label}</span>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default Breadcrumb;
