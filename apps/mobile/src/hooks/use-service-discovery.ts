import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Zeroconf from 'react-native-zeroconf';

const SCAN_TIMEOUT_MS = 5_000;
const MAX_RETRIES = 3;

interface UseServiceDiscoveryOptions {
  enabled?: boolean;
}

interface UseServiceDiscoveryResult {
  serverUrl: string | null;
  isSearching: boolean;
  hasTimedOut: boolean;
  retry: () => void;
}

export function useServiceDiscovery(
  options: UseServiceDiscoveryOptions = {}
): UseServiceDiscoveryResult {
  const { enabled = true } = options;
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(enabled);
  const [hasTimedOut, setHasTimedOut] = useState(false);
  const retryCount = useRef(0);
  const zeroconfRef = useRef<Zeroconf | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startScan = useCallback(() => {
    setIsSearching(true);
    setHasTimedOut(false);

    const zeroconf = new Zeroconf();
    zeroconfRef.current = zeroconf;

    zeroconf.on('resolved', (service) => {
      if (service.name === 'Orka Server') {
        const host = service.host || service.addresses?.[0];
        if (host) {
          setServerUrl(`http://${host}:${service.port}`);
          setIsSearching(false);
          retryCount.current = 0;
          zeroconf.stop();
        }
      }
    });

    zeroconf.on('error', (err) => {
      console.warn('[mDNS] Discovery error:', err);
    });

    zeroconf.scan('orka', 'tcp', Platform.OS === 'ios' ? 'local.' : '');

    timeoutRef.current = setTimeout(() => {
      zeroconf.stop();
      zeroconf.removeAllListeners();

      if (retryCount.current < MAX_RETRIES - 1) {
        retryCount.current += 1;
        startScan();
      } else {
        setIsSearching(false);
        setHasTimedOut(true);
      }
    }, SCAN_TIMEOUT_MS);
  }, []);

  const retry = useCallback(() => {
    retryCount.current = 0;
    startScan();
  }, [startScan]);

  useEffect(() => {
    if (!enabled) return;
    startScan();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (zeroconfRef.current) {
        zeroconfRef.current.stop();
        zeroconfRef.current.removeAllListeners();
      }
    };
  }, [enabled, startScan]);

  return { serverUrl, isSearching, hasTimedOut, retry };
}
