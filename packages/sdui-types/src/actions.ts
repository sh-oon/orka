export interface NavigateAction {
  type: 'navigate';
  route: string;
  params?: Record<string, string>;
}

export interface DeeplinkAction {
  type: 'deeplink';
  url: string;
}

export interface DismissAction {
  type: 'dismiss';
  blockId: string;
}

export interface TrackAction {
  type: 'track';
  event: string;
  properties?: Record<string, string | number | boolean>;
}

export type SduiAction = NavigateAction | DeeplinkAction | DismissAction | TrackAction;
