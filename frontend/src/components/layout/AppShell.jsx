import { Activity } from 'lucide-react';
import { TopBar } from '@/components/navigation';

export function AppShell({
  title = 'Industrial IoT Machine Monitoring',
  subtitle = 'Supervisor Console',
  rightContent = null,
  children,
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <TopBar
        left={
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="font-semibold text-slate-900 text-sm tracking-tight sm:text-base">
                {title}
              </span>
              {subtitle && (
                <span className="ml-2 inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {subtitle}
                </span>
              )}
            </div>
          </div>
        }
        right={rightContent}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export default AppShell;
