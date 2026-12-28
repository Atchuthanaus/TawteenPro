import { useCallback, useEffect, useRef, useState } from 'react';
import { friendlyErrorMessage } from '@/utils/friendlyError';

export function useBrandingAction(fallback: string) {
  const mounted = useRef(true);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const active = useCallback(() => mounted.current, []);
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try { await action(); }
    catch (e) { if (active()) setError(friendlyErrorMessage(e, fallback)); }
    finally { lock.current = false; if (active()) setBusy(false); }
  }
  return { run, active, busy, error };
}
