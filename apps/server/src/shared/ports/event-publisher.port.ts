export const EVENT_PUBLISHER = Symbol('EVENT_PUBLISHER');

export interface EventPublisherPort {
  publish(channel: string, message: string): Promise<number>;
}
