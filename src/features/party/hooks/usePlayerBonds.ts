import { useCallback, useEffect, useRef, useState } from 'react';
import { createPlayerBondApi, type PlayerBondState } from '../player-bond-api';

const api = createPlayerBondApi();

export function usePlayerBonds(characterId: string, enabled: boolean) {
  const [state, setState] = useState<PlayerBondState | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const generation = useRef(0);

  const refresh = useCallback(async () => {
    const current = ++generation.current;
    if (!enabled) { setState(null); setUnavailable(false); return; }
    const response = await api.state(characterId);
    if (current !== generation.current) return;
    setState(response.value ?? null);
    setUnavailable(!response.value);
  }, [characterId, enabled]);

  useEffect(() => {
    void refresh();
    if (!enabled) return;
    const interval = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 10_000);
    const reconnect = () => void refresh();
    window.addEventListener('online', reconnect);
    document.addEventListener('visibilitychange', reconnect);
    return () => {
      generation.current++;
      window.clearInterval(interval);
      window.removeEventListener('online', reconnect);
      document.removeEventListener('visibilitychange', reconnect);
    };
  }, [enabled, refresh]);

  return { state, unavailable, refresh };
}
