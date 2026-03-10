'use client';

import { cn } from '@orka/utils';
import { Text } from '../text';
import type { AlertVariants } from './alert.variants';
import { alertVariants } from './alert.variants';

/* ---------------------------------------------------------------------------
 * Alert
 * --------------------------------------------------------------------------- */

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariants['variant'];
  children: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
}

export function Alert({ variant = 'default', children, className, ref, ...props }: AlertProps) {
  return (
    <div
      ref={ref}
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      data-test-id="alert"
      {...props}
    >
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * AlertIcon
 * --------------------------------------------------------------------------- */

export interface AlertIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLSpanElement>;
}

export function AlertIcon({ children, className, ref, ...props }: AlertIconProps) {
  return (
    <span
      ref={ref}
      className={cn('flex-shrink-0 mt-0.5', className)}
      data-test-id="alert-icon"
      {...props}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------------------
 * AlertTitle
 * --------------------------------------------------------------------------- */

export interface AlertTitleProps {
  children: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLHeadingElement>;
}

export function AlertTitle({ children, className, ref }: AlertTitleProps) {
  return (
    <Text
      ref={ref}
      as="h5"
      typography="body-sm-semibold"
      color="foreground"
      className={className}
      data-test-id="alert-title"
    >
      {children}
    </Text>
  );
}

/* ---------------------------------------------------------------------------
 * AlertDescription
 * --------------------------------------------------------------------------- */

export interface AlertDescriptionProps {
  children: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLParagraphElement>;
}

export function AlertDescription({ children, className, ref }: AlertDescriptionProps) {
  return (
    <Text
      ref={ref}
      as="p"
      typography="body-sm-regular"
      color="muted"
      className={cn('mt-1', className)}
      data-test-id="alert-description"
    >
      {children}
    </Text>
  );
}

/* ---------------------------------------------------------------------------
 * AlertDefaultIcon
 * --------------------------------------------------------------------------- */

type AlertVariant = NonNullable<AlertVariants['variant']>;

const iconColorMap: Record<AlertVariant, string> = {
  default: 'text-muted-foreground',
  success: 'text-green-600',
  warning: 'text-yellow-600',
  error: 'text-red-600',
  info: 'text-blue-600',
};

function InfoIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      width={20}
      height={20}
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function SuccessIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      width={20}
      height={20}
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function WarningIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      width={20}
      height={20}
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ErrorIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      width={20}
      height={20}
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
        clipRule="evenodd"
      />
    </svg>
  );
}

const iconMap: Record<AlertVariant, React.FC<{ className?: string }>> = {
  default: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  error: ErrorIcon,
  info: InfoIcon,
};

export interface AlertDefaultIconProps {
  variant?: AlertVariant;
  className?: string;
}

export function AlertDefaultIcon({ variant = 'default', className }: AlertDefaultIconProps) {
  const Icon = iconMap[variant];
  return <Icon className={cn(iconColorMap[variant], className)} />;
}
