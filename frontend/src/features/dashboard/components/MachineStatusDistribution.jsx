export function MachineStatusDistribution({ machines = [] }) {
  const total = machines.length;
  const running = machines.filter((m) => m.status === 'running').length;
  const idle = machines.filter((m) => m.status === 'idle').length;
  const fault = machines.filter((m) => m.status === 'fault').length;

  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    {
      key: 'running',
      label: 'Running',
      count: running,
      pct: pct(running),
      color: '#16A34A',
      dot: 'bg-[#16A34A]',
      pill: 'bg-green-50/85 border-green-100 text-green-900',
    },
    {
      key: 'idle',
      label: 'Idle',
      count: idle,
      pct: pct(idle),
      color: '#D97706',
      dot: 'bg-[#D97706]',
      pill: 'bg-amber-50/85 border-amber-100 text-amber-900',
    },
    {
      key: 'fault',
      label: 'Fault',
      count: fault,
      pct: pct(fault),
      color: '#DC2626',
      dot: 'bg-[#DC2626]',
      pill: 'bg-red-50/85 border-red-100 text-red-900',
    },
  ];

  let accumulatedOffset = 0;

  return (
    <section
      aria-label="Machine Status Distribution"
      className="glass-panel rounded-2xl px-5 py-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex items-center gap-4 shrink-0">
        <div className="relative h-20 w-20 shrink-0 flex items-center justify-center">
          <svg className="h-20 w-20 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#DCE6F3"
              strokeWidth="12"
            />
            {total > 0 &&
              segments.map((seg) => {
                if (seg.count === 0) return null;
                const dashLength = (seg.count / total) * circumference;
                const dashOffset = -accumulatedOffset;
                accumulatedOffset += dashLength;
                return (
                  <circle
                    key={seg.key}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="12"
                    strokeDasharray={`${dashLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-base font-bold text-[#111827] tabular-nums leading-none">{total}</span>
            <span className="text-[10px] font-medium text-[#475569] mt-0.5">Total</span>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[#111827]">Machine Status Distribution</h2>
          <p className="text-xs text-[#475569] mt-0.5">Live share across monitored equipment</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 lg:max-w-2xl">
        {segments.map((seg) => (
          <div
            key={seg.key}
            className="glass-card rounded-xl px-4 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${seg.dot}`} aria-hidden="true" />
              <span className="text-sm font-medium text-[#111827] truncate">{seg.label}</span>
            </div>
            <div className="flex items-baseline gap-2 tabular-nums shrink-0">
              <span className="text-base font-bold text-[#111827]">{seg.count}</span>
              <span className="text-xs font-medium text-[#475569]">{seg.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
