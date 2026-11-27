import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Standalone PlantPulse brand logo with optional wordmark and subtitle.
 * Renders the official transparent logo image directly without any frame,
 * background, border, or shadow.
 */
export function PlantPulseLogo({
  width = 52,
  height = 52,
  showWordmark = true,
  showSubtitle = true,
  showTooltipOnFocus = false,
  className = '',
  imgClassName = '',
  wordmarkClassName = '',
  subtitleClassName = '',
}) {
  const subtitleRef = useRef(null);
  const tooltipId = useId();
  const [hovered, setHovered] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const isTooltipVisible = showSubtitle && (hovered || showTooltipOnFocus);

  function updateCoords() {
    if (!subtitleRef.current) return;
    const rect = subtitleRef.current.getBoundingClientRect();
    setCoords({
      top: rect.bottom + 8,
      left: rect.left,
    });
  }

  function handleSubtitleMouseEnter() {
    updateCoords();
    setHovered(true);
  }

  function handleSubtitleMouseLeave() {
    setHovered(false);
  }

  // Keep coordinates fresh when keyboard focus triggers the tooltip
  if (showTooltipOnFocus && subtitleRef.current && coords.top === 0 && coords.left === 0) {
    const rect = subtitleRef.current.getBoundingClientRect();
    if (rect.bottom > 0) {
      coords.top = rect.bottom + 8;
      coords.left = rect.left;
    }
  }

  return (
    <div className={['group flex items-center gap-3 min-w-0', className].filter(Boolean).join(' ')}>
      <img
        src="/plantpulse-logo.png"
        alt="PlantPulse logo"
        style={{ width, height }}
        className={[
          'shrink-0 object-contain transition-[filter,opacity] duration-200 group-hover:brightness-110',
          imgClassName,
        ]
          .filter(Boolean)
          .join(' ')}
      />
      {(showWordmark || showSubtitle) && (
        <div className="min-w-0">
          {showWordmark && (
            <p
              className={[
                'font-bold text-white text-base tracking-tight truncate transition-all duration-200 group-hover:text-[#60A5FA] hover:text-[#60A5FA] hover:opacity-95',
                wordmarkClassName,
              ]
                .filter(Boolean)
                .join(' ')}
            >
              PlantPulse
            </p>
          )}
          {showSubtitle && (
            <p
              ref={subtitleRef}
              onMouseEnter={handleSubtitleMouseEnter}
              onMouseLeave={handleSubtitleMouseLeave}
              aria-describedby={isTooltipVisible ? tooltipId : undefined}
              className={[
                'text-xs text-slate-300 truncate transition-colors duration-200 group-hover:text-slate-100 hover:text-white',
                subtitleClassName,
              ]
                .filter(Boolean)
                .join(' ')}
            >
              Industrial Machine Intelligence
            </p>
          )}
        </div>
      )}

      {isTooltipVisible &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            style={{ top: coords.top, left: coords.left }}
            className="fixed z-50 pointer-events-none whitespace-nowrap rounded-lg bg-[#0F172A] border border-slate-700/80 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg transition-opacity duration-200 opacity-100"
          >
            Industrial Machine Intelligence
          </div>,
          document.body
        )}
    </div>
  );
}
