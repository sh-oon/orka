import type {
  SDUIAlertComponent,
  SDUIBadgeComponent,
  SDUICardComponent,
  SDUIComponent,
  SDUIGridComponent,
  SDUIListComponent,
  SDUIListItem,
  SDUISectionComponent,
  SDUIStackComponent,
  SDUIStatComponent,
  SDUITableColumn,
  SDUITableComponent,
  SDUITextComponent,
} from '@orka/types';

let idCounter = 0;

export function uid(prefix: string): string {
  return `${prefix}-${++idCounter}`;
}

export function resetIdCounter(): void {
  idCounter = 0;
}

// ─── Text helpers ─────────────────────────────────────────────────────────────

export function heading(content: string, level: 1 | 2 | 3 = 1): SDUITextComponent {
  return {
    id: uid('heading'),
    type: 'text',
    content,
    variant: `heading${level}` as 'heading1' | 'heading2' | 'heading3',
  };
}

export function body(content: string): SDUITextComponent {
  return { id: uid('body'), type: 'text', content, variant: 'body' };
}

export function code(content: string): SDUITextComponent {
  return { id: uid('code'), type: 'text', content, variant: 'code' };
}

export function caption(content: string): SDUITextComponent {
  return { id: uid('caption'), type: 'text', content, variant: 'caption' };
}

// ─── Layout helpers ───────────────────────────────────────────────────────────

export function vstack(children: SDUIComponent[], gap = 4): SDUIStackComponent {
  return {
    id: uid('vstack'),
    type: 'stack',
    direction: 'vertical',
    gap,
    children,
  };
}

export function hstack(children: SDUIComponent[], gap = 4): SDUIStackComponent {
  return {
    id: uid('hstack'),
    type: 'stack',
    direction: 'horizontal',
    gap,
    children,
  };
}

export function section(
  title: string,
  children: SDUIComponent[],
  collapsible = true
): SDUISectionComponent {
  return {
    id: uid('section'),
    type: 'section',
    title,
    collapsible,
    children,
  };
}

// ─── New helpers ──────────────────────────────────────────────────────────────

export function badge(
  label: string,
  variant: SDUIBadgeComponent['variant'] = 'default'
): SDUIBadgeComponent {
  return { id: uid('badge'), type: 'badge', label, variant };
}

export function stat(
  label: string,
  value: string,
  change?: string,
  trend?: 'up' | 'down'
): SDUIStatComponent {
  return { id: uid('stat'), type: 'stat', label, value, change, trend };
}

export function card(
  title: string,
  children: SDUIComponent[],
  description?: string
): SDUICardComponent {
  return { id: uid('card'), type: 'card', title, description, children };
}

export function list(items: SDUIListItem[]): SDUIListComponent {
  return { id: uid('list'), type: 'list', items };
}

export function grid(columns: number, children: SDUIComponent[], gap?: number): SDUIGridComponent {
  return { id: uid('grid'), type: 'grid', columns, gap, children };
}

export function alert(
  message: string,
  variant: SDUIAlertComponent['variant'] = 'info',
  title?: string
): SDUIAlertComponent {
  return { id: uid('alert'), type: 'alert', message, variant, title };
}

export function table(
  columns: SDUITableColumn[],
  rows: Record<string, string>[],
  emptyMessage?: string
): SDUITableComponent {
  return { id: uid('table'), type: 'table', columns, rows, emptyMessage };
}
