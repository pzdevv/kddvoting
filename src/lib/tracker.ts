/**
 * Client-side micro-tracker helper with memory buffering to prevent
 * excessive network requests and database write loops during typing.
 */

let eventQueue: Array<{ eventType: string; description: string }> = [];
let flushTimer: NodeJS.Timeout | null = null;

function flushQueue() {
  if (eventQueue.length === 0) return;
  const batch = [...eventQueue];
  eventQueue = [];

  // Combine micro events or send latest batch
  for (const item of batch) {
    try {
      const payload = JSON.stringify(item);
      if (typeof window !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/track', blob);
      } else {
        fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        }).catch(() => {});
      }
    } catch (e) {}
  }
}

export function trackMicroEvent(eventType: string, description: string, immediate = false) {
  try {
    // Filter out redundant high-frequency digit typing logs to prevent DB write bloat
    if (eventType === 'TRACK_KEYPAD_PRESS') {
      return; // Keypad presses are handled cleanly in local state
    }

    eventQueue.push({ eventType, description });

    if (immediate) {
      if (flushTimer) clearTimeout(flushTimer);
      flushQueue();
    } else if (!flushTimer) {
      flushTimer = setTimeout(() => {
        flushTimer = null;
        flushQueue();
      }, 2000);
    }
  } catch (err) {
    // Non-blocking fallback
  }
}
