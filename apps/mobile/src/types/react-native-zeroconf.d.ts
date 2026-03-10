declare module 'react-native-zeroconf' {
  interface ZeroconfService {
    name: string;
    fullName: string;
    host: string;
    port: number;
    addresses: string[];
    txt: Record<string, string>;
  }

  type ZeroconfEvent = 'resolved' | 'found' | 'remove' | 'start' | 'stop' | 'update' | 'error';

  class Zeroconf {
    scan(type?: string, protocol?: string, domain?: string): void;
    stop(): void;
    on(event: 'resolved', callback: (service: ZeroconfService) => void): void;
    on(event: 'error', callback: (err: Error) => void): void;
    on(event: ZeroconfEvent, callback: (...args: unknown[]) => void): void;
    removeAllListeners(): void;
  }

  export default Zeroconf;
}
