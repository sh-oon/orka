import { type FormEvent, type KeyboardEvent, useCallback, useId, useState } from 'react';
import type {
  SDUIAction,
  SDUIAlertComponent,
  SDUIBadgeComponent,
  SDUIButtonComponent,
  SDUICardComponent,
  SDUIComponent,
  SDUIFormComponent,
  SDUIFormFieldComponent,
  SDUIGridComponent,
  SDUIImageComponent,
  SDUIListComponent,
  SDUISectionComponent,
  SDUIStackComponent,
  SDUIStatComponent,
  SDUITableComponent,
  SDUITextComponent,
} from '@orka/types';
import { Badge, Button, Input, toast } from '@orka/ui';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

const sduiBadgeVariantMap: Record<string, 'default' | 'destructive' | 'success' | 'warning'> = {
  default: 'default',
  success: 'success',
  warning: 'warning',
  error: 'destructive',
  info: 'default',
};

// ---------------------------------------------------------------------------
// Action handler hook
// ---------------------------------------------------------------------------

function useActionHandler() {
  const navigate = useNavigate();

  return useCallback(
    async (action: SDUIAction) => {
      switch (action.type) {
        case 'navigate':
          navigate(action.url);
          break;
        case 'api-call':
          try {
            await apiClient(action.endpoint, {
              method: action.method,
              json: action.body || undefined,
            }).json();
            toast.success('Action completed');
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Action failed');
          }
          break;
        case 'refresh':
          window.location.reload();
          break;
        case 'show-toast':
          toast.info(action.message);
          break;
      }
    },
    [navigate]
  );
}

// ---------------------------------------------------------------------------
// Component renderers
// ---------------------------------------------------------------------------

function StackRenderer({ component }: { component: SDUIStackComponent }) {
  const isHorizontal = component.direction === 'horizontal';
  const gapClass = component.gap ? `gap-${component.gap}` : 'gap-4';

  const alignMap = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
  };
  const justifyMap = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
  };

  const classes = [
    'flex',
    isHorizontal ? 'flex-row' : 'flex-col',
    gapClass,
    component.align ? alignMap[component.align] : '',
    component.justify ? justifyMap[component.justify] : '',
    component.padding ? `p-${component.padding}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      {component.children?.map((child, i) => (
        <SDUIRenderer
          key={child.id ?? i}
          component={child}
        />
      ))}
    </div>
  );
}

function GridRenderer({ component }: { component: SDUIGridComponent }) {
  const colsMap: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  };
  const gapClass = component.gap ? `gap-${component.gap}` : 'gap-4';
  const colsClass = colsMap[component.columns] ?? `grid-cols-${component.columns}`;

  return (
    <div className={`grid ${colsClass} ${gapClass}`}>
      {component.children?.map((child, i) => (
        <SDUIRenderer
          key={child.id ?? i}
          component={child}
        />
      ))}
    </div>
  );
}

function CardRenderer({ component }: { component: SDUICardComponent }) {
  return (
    <Card>
      {(component.title || component.description) && (
        <CardHeader>
          {component.title && <CardTitle>{component.title}</CardTitle>}
          {component.description && <CardDescription>{component.description}</CardDescription>}
        </CardHeader>
      )}
      {component.children && component.children.length > 0 && (
        <CardContent>
          <div className="space-y-3">
            {component.children.map((child, i) => (
              <SDUIRenderer
                key={child.id ?? i}
                component={child}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function SectionRenderer({ component }: { component: SDUISectionComponent }) {
  const [collapsed, setCollapsed] = useState(component.defaultCollapsed ?? false);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{component.title}</h2>
          {component.subtitle && <p className="text-sm text-gray-500">{component.subtitle}</p>}
        </div>
        {component.collapsible && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </Button>
        )}
      </div>
      {!collapsed &&
        component.children?.map((child, i) => (
          <SDUIRenderer
            key={child.id ?? i}
            component={child}
          />
        ))}
    </section>
  );
}

function TextRenderer({ component }: { component: SDUITextComponent }) {
  const variantMap: Record<string, string> = {
    heading1: 'text-2xl font-bold text-gray-900',
    heading2: 'text-xl font-semibold text-gray-900',
    heading3: 'text-lg font-medium text-gray-900',
    body: 'text-sm text-gray-700',
    caption: 'text-xs text-gray-500',
    code: 'font-mono text-sm bg-gray-100 rounded px-1.5 py-0.5 text-gray-800',
  };

  const className = variantMap[component.variant ?? 'body'] ?? variantMap.body;

  if (component.variant === 'code') {
    return <code className={className}>{component.content}</code>;
  }

  return <p className={className}>{component.content}</p>;
}

function BadgeRenderer({ component }: { component: SDUIBadgeComponent }) {
  const variantMap: Record<
    string,
    'default' | 'success' | 'warning' | 'destructive' | 'secondary'
  > = {
    default: 'default',
    success: 'success',
    warning: 'warning',
    error: 'destructive',
    info: 'secondary',
  };

  return (
    <Badge variant={variantMap[component.variant ?? 'default'] ?? 'default'}>
      {component.label}
    </Badge>
  );
}

function StatRenderer({ component }: { component: SDUIStatComponent }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-sm text-gray-500">{component.label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{component.value}</p>
      {component.change && (
        <p
          className={`mt-1 text-xs font-medium ${
            component.trend === 'up'
              ? 'text-green-600'
              : component.trend === 'down'
                ? 'text-red-600'
                : 'text-gray-500'
          }`}
        >
          {component.trend === 'up' ? '+' : component.trend === 'down' ? '-' : ''}
          {component.change}
        </p>
      )}
    </div>
  );
}

function TableRenderer({ component }: { component: SDUITableComponent }) {
  if (component.rows.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-500">
        {component.emptyMessage ?? 'No data'}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr>
            {component.columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 font-medium text-gray-700"
                style={col.width ? { width: col.width } : undefined}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {component.rows.map((row) => {
            const rowKey = component.columns.map((col) => row[col.key] ?? '').join('|');
            return (
              <tr
                key={rowKey}
                className="hover:bg-gray-50"
              >
                {component.columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-gray-700"
                  >
                    {row[col.key] ?? ''}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ListRenderer({ component }: { component: SDUIListComponent }) {
  const navigate = useNavigate();

  if (component.items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-500">
        {component.emptyMessage ?? 'No items'}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200">
      {component.items.map((item) => (
        <li
          key={item.id}
          className={`flex items-center justify-between px-4 py-3 ${
            item.href ? 'cursor-pointer hover:bg-gray-50' : ''
          }`}
          role={item.href ? 'link' : undefined}
          tabIndex={item.href ? 0 : undefined}
          onClick={item.href ? () => navigate(item.href!) : undefined}
          onKeyDown={
            item.href
              ? (e: KeyboardEvent<HTMLLIElement>) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(item.href!);
                  }
                }
              : undefined
          }
        >
          <div>
            <p className="text-sm font-medium text-gray-900">{item.title}</p>
            {item.subtitle && <p className="text-xs text-gray-500">{item.subtitle}</p>}
          </div>
          {item.badge && (
            <Badge variant={sduiBadgeVariantMap[item.badge.variant ?? 'default']}>
              {item.badge.label}
            </Badge>
          )}
        </li>
      ))}
    </ul>
  );
}

function ImageRenderer({ component }: { component: SDUIImageComponent }) {
  return (
    <img
      src={component.src}
      alt={component.alt}
      width={component.width}
      height={component.height}
      className="rounded-md"
      style={{ objectFit: component.objectFit ?? 'cover' }}
    />
  );
}

function ButtonRenderer({ component }: { component: SDUIButtonComponent }) {
  const handleAction = useActionHandler();

  const variantMap: Record<string, 'primary' | 'outline' | 'destructive' | 'ghost'> = {
    primary: 'primary',
    secondary: 'outline',
    danger: 'destructive',
    ghost: 'ghost',
  };

  return (
    <Button
      variant={variantMap[component.variant ?? 'primary'] ?? 'primary'}
      onClick={() => handleAction(component.action)}
    >
      {component.label}
    </Button>
  );
}

function FormRenderer({ component }: { component: SDUIFormComponent }) {
  const handleAction = useActionHandler();
  const [formData, setFormData] = useState<Record<string, string>>({});

  function handleChange(name: string, value: string) {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const action = { ...component.action };
    if (action.type === 'api-call') {
      action.body = { ...action.body, ...formData };
    }
    handleAction(action);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {component.children?.map((child, i) => {
        if (child.type === 'form-field') {
          return (
            <FormFieldRenderer
              key={child.id ?? i}
              component={child}
              value={formData[child.name] ?? child.defaultValue ?? ''}
              onChange={(v) => handleChange(child.name, v)}
            />
          );
        }
        return (
          <SDUIRenderer
            key={child.id ?? i}
            component={child}
          />
        );
      })}
      <Button type="submit">{component.submitLabel ?? 'Submit'}</Button>
    </form>
  );
}

function FormFieldRenderer({
  component,
  value,
  onChange,
}: {
  component: SDUIFormFieldComponent;
  value: string;
  onChange: (value: string) => void;
}) {
  const generatedId = useId();
  const fieldId = component.id ?? `${generatedId}-${component.name}`;

  if (component.fieldType === 'textarea') {
    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-gray-700"
        >
          {component.label}
          {component.required && <span className="text-red-500"> *</span>}
        </label>
        <textarea
          id={fieldId}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={component.placeholder}
          required={component.required}
        />
      </div>
    );
  }

  if (component.fieldType === 'select') {
    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-gray-700"
        >
          {component.label}
          {component.required && <span className="text-red-500"> *</span>}
        </label>
        <select
          id={fieldId}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={component.required}
        >
          <option value="">{component.placeholder ?? 'Select...'}</option>
          {component.options?.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
            >
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={fieldId}
        className="text-sm font-medium text-gray-700"
      >
        {component.label}
        {component.required && <span className="text-red-500"> *</span>}
      </label>
      <Input
        id={fieldId}
        type={component.fieldType}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={component.placeholder}
        required={component.required}
      />
    </div>
  );
}

function AlertRenderer({ component }: { component: SDUIAlertComponent }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const variantStyles: Record<string, string> = {
    info: 'border-blue-200 bg-blue-50 text-blue-800',
    success: 'border-green-200 bg-green-50 text-green-800',
    warning: 'border-yellow-200 bg-yellow-50 text-yellow-800',
    error: 'border-red-200 bg-red-50 text-red-800',
  };

  const style = variantStyles[component.variant ?? 'info'] ?? variantStyles.info;

  return (
    <div
      className={`rounded-md border p-4 ${style}`}
      role="alert"
    >
      <div className="flex items-start justify-between">
        <div>
          {component.title && <p className="font-medium">{component.title}</p>}
          <p className="text-sm">{component.message}</p>
        </div>
        {component.dismissible && (
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="ml-3 text-sm opacity-70 hover:opacity-100"
            aria-label="Dismiss"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main renderer
// ---------------------------------------------------------------------------

export function SDUIRenderer({ component }: { component: SDUIComponent }) {
  switch (component.type) {
    case 'stack':
      return <StackRenderer component={component} />;
    case 'grid':
      return <GridRenderer component={component} />;
    case 'card':
      return <CardRenderer component={component} />;
    case 'section':
      return <SectionRenderer component={component} />;
    case 'text':
      return <TextRenderer component={component} />;
    case 'badge':
      return <BadgeRenderer component={component} />;
    case 'stat':
      return <StatRenderer component={component} />;
    case 'table':
      return <TableRenderer component={component} />;
    case 'list':
      return <ListRenderer component={component} />;
    case 'image':
      return <ImageRenderer component={component} />;
    case 'button':
      return <ButtonRenderer component={component} />;
    case 'form':
      return <FormRenderer component={component} />;
    case 'form-field':
      return (
        <FormFieldRenderer
          component={component}
          value={component.defaultValue ?? ''}
          onChange={() => {}}
        />
      );
    case 'alert':
      return <AlertRenderer component={component} />;
    default:
      return null;
  }
}
