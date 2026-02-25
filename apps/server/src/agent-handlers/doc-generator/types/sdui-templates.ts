import type {
  SDUIComponent,
  SDUISectionComponent,
  SDUIStackComponent,
  SDUITextComponent,
} from '@a2a/types';

let idCounter = 0;
function uid(prefix: string): string {
  return `${prefix}-${++idCounter}`;
}

export function resetIdCounter(): void {
  idCounter = 0;
}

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
