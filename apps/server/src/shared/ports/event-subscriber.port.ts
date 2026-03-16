export const EVENT_SUBSCRIBER = Symbol('EVENT_SUBSCRIBER');

export interface EventSubscriberPort {
  subscribe(channel: string, callback: (message: string) => void): Promise<void>;
  unsubscribe(channel: string, callback?: (message: string) => void): Promise<void>;
}
