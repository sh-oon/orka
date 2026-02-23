/**
 * Server-Driven UI (SDUI) type definitions.
 *
 * These types describe a component tree that the server sends to the client.
 * The client recursively renders the tree without needing to know the
 * business logic behind the layout.
 */

// ─── Actions ──────────────────────────────────────────────────────────────────

/** Navigate to an internal route. */
export interface SDUINavigateAction {
  type: 'navigate';
  url: string;
}

/** Call a backend API endpoint. */
export interface SDUIApiCallAction {
  type: 'api-call';
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: Record<string, unknown>;
}

/** Reload the current page. */
export interface SDUIRefreshAction {
  type: 'refresh';
}

/** Show a toast / alert message. */
export interface SDUIShowToastAction {
  type: 'show-toast';
  message: string;
}

/** Union of all possible SDUI actions. */
export type SDUIAction =
  | SDUINavigateAction
  | SDUIApiCallAction
  | SDUIRefreshAction
  | SDUIShowToastAction;

// ─── Components ───────────────────────────────────────────────────────────────

/** Base fields shared by every SDUI component. */
export interface SDUIBaseComponent {
  /** Unique identifier for keying during rendering. */
  id?: string;
}

/** Flex container that stacks children horizontally or vertically. */
export interface SDUIStackComponent extends SDUIBaseComponent {
  type: 'stack';
  direction: 'horizontal' | 'vertical';
  gap?: number;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  padding?: number;
  children?: SDUIComponent[];
}

/** CSS grid layout. */
export interface SDUIGridComponent extends SDUIBaseComponent {
  type: 'grid';
  columns: number;
  gap?: number;
  children?: SDUIComponent[];
}

/** Bordered card with optional title / description. */
export interface SDUICardComponent extends SDUIBaseComponent {
  type: 'card';
  title?: string;
  description?: string;
  children?: SDUIComponent[];
}

/** Section with title, optional subtitle, and optional collapsibility. */
export interface SDUISectionComponent extends SDUIBaseComponent {
  type: 'section';
  title: string;
  subtitle?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  children?: SDUIComponent[];
}

/** Text element with semantic variant. */
export interface SDUITextComponent extends SDUIBaseComponent {
  type: 'text';
  content: string;
  variant?: 'heading1' | 'heading2' | 'heading3' | 'body' | 'caption' | 'code';
}

/** Small coloured pill label. */
export interface SDUIBadgeComponent extends SDUIBaseComponent {
  type: 'badge';
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}

/** KPI stat card showing label, value and optional trend indicator. */
export interface SDUIStatComponent extends SDUIBaseComponent {
  type: 'stat';
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down';
}

/** Table column descriptor. */
export interface SDUITableColumn {
  key: string;
  header: string;
  width?: string;
}

/** Data table. */
export interface SDUITableComponent extends SDUIBaseComponent {
  type: 'table';
  columns: SDUITableColumn[];
  rows: Record<string, string>[];
  emptyMessage?: string;
}

/** A single item inside an SDUIListComponent. */
export interface SDUIListItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: { label: string; variant?: 'default' | 'success' | 'warning' | 'error' | 'info' };
  href?: string;
}

/** List of items, each with optional badge and link. */
export interface SDUIListComponent extends SDUIBaseComponent {
  type: 'list';
  items: SDUIListItem[];
  emptyMessage?: string;
}

/** Image element. */
export interface SDUIImageComponent extends SDUIBaseComponent {
  type: 'image';
  src: string;
  alt: string;
  width?: number;
  height?: number;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none';
}

/** Clickable button that triggers an action. */
export interface SDUIButtonComponent extends SDUIBaseComponent {
  type: 'button';
  label: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  action: SDUIAction;
}

/** Form that collects data and triggers an action on submit. */
export interface SDUIFormComponent extends SDUIBaseComponent {
  type: 'form';
  action: SDUIAction;
  submitLabel?: string;
  children?: SDUIComponent[];
}

/** Individual form field. */
export interface SDUIFormFieldComponent extends SDUIBaseComponent {
  type: 'form-field';
  name: string;
  label: string;
  fieldType: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select';
  placeholder?: string;
  required?: boolean;
  defaultValue?: string;
  options?: { label: string; value: string }[];
}

/** Alert / notification banner. */
export interface SDUIAlertComponent extends SDUIBaseComponent {
  type: 'alert';
  title?: string;
  message: string;
  variant?: 'info' | 'success' | 'warning' | 'error';
  dismissible?: boolean;
}

/** Union of all SDUI component types. */
export type SDUIComponent =
  | SDUIStackComponent
  | SDUIGridComponent
  | SDUICardComponent
  | SDUISectionComponent
  | SDUITextComponent
  | SDUIBadgeComponent
  | SDUIStatComponent
  | SDUITableComponent
  | SDUIListComponent
  | SDUIImageComponent
  | SDUIButtonComponent
  | SDUIFormComponent
  | SDUIFormFieldComponent
  | SDUIAlertComponent;

// ─── Screen ───────────────────────────────────────────────────────────────────

/** A full SDUI screen returned by the backend. */
export interface SDUIScreen {
  /** Machine-readable screen identifier. */
  id: string;
  /** Human-readable title for the screen. */
  title: string;
  /** Root component tree. */
  root: SDUIComponent;
}
