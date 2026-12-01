/**
 * Owns: event/combat log list rendering.
 *
 * Consumes structured `GameLogEvent`s (legacy strings are adapted at
 * ingress, never here). Newest-at-top ordering — the freshest entry appears
 * directly under the top of the panel.
 *
 * Display settings (font size, flavor mode) are owned by useEventLogDisplay
 * and rendered as EventLogControls — typically mounted next to the command
 * input bar so the log itself stays chrome-free.
 */
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import EventLogLine from '@/features/combat/components/EventLogLine';
import type { GameLogEvent } from '@/features/combat/events/log-event';
import {
  FONT_SIZE_CLASS,
  type EventLogDisplay,
} from '@/features/combat/hooks/useEventLogDisplay';

interface EventLogPanelProps {
  filteredEventLog: GameLogEvent[];
  display: EventLogDisplay;
  className?: string;
}

export default function EventLogPanel({
  filteredEventLog,
  display,
  className,
}: EventLogPanelProps) {
  const { displayMode, fontSize } = display;

  // Newest first; preserve original index in the key so React keys stay stable.
  const reversedLog = useMemo(
    () => filteredEventLog
      .map((event, i) => ({ event, key: event.id || String(i) }))
      // Never draw two round dividers back to back (e.g. catch-up + round).
      .filter(({ event }, i, all) => !(event.effectType === 'tick_separator'
        && i > 0 && all[i - 1].event.effectType === 'tick_separator'))
      .reverse(),
    [filteredEventLog],
  );

  const renderEvent = ({ event, key }: { event: GameLogEvent; key: string }) => {
    if (event.effectType === 'tick_separator') {
      return (
        <div key={key} className="round-divider" role="separator" aria-label={event.message || 'New round'}>
          {event.message ? <span className="round-divider-label">{event.message}</span> : null}
        </div>
      );
    }
    return <EventLogLine key={key} event={event} displayMode={displayMode} />;
  };

  return (
    <div className={cn("min-h-0 border-t border-border px-3 py-2 flex flex-col", className || "flex-[3]")}>
      <div
        className={cn('flex-1 min-h-0 overflow-y-auto p-2 surface-row rounded', FONT_SIZE_CLASS[fontSize])}
      >
        {reversedLog.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">Your journey begins...</p>
        ) : (
          reversedLog.map(renderEvent)
        )}
      </div>
    </div>
  );
}
