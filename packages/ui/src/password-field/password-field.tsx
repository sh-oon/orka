'use client';

import { useState } from 'react';
import { Field } from '../field';
import { Flex } from '../flex';
import { useControllableInput, useMergedRef } from '../hooks';
import { EyeIcon, EyeOffIcon, XIcon } from '../icons';
import { Input } from '../input';
import { type InputVariants, sizeConfig } from '../input/input.variants';

export interface PasswordFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'>,
    InputVariants {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  clearable?: boolean;
  onClear?: () => void;
  ref?: React.Ref<HTMLInputElement>;
}

export function PasswordField({
  label,
  helperText,
  errorMessage,
  required,
  disabled,
  clearable,
  onClear,
  variant,
  size,
  className,
  ref,
  value,
  defaultValue,
  onChange,
  ...rest
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const {
    value: currentValue,
    inputRef,
    handleChange,
    clear,
  } = useControllableInput({ value, defaultValue, onChange });
  const mergedRef = useMergedRef(ref, inputRef);
  const config = sizeConfig[size ?? 'md'];

  const showClear = clearable && currentValue !== '' && currentValue !== undefined;

  const handleClear = () => {
    clear();
    onClear?.();
  };

  const floatingLabel = label || undefined;

  return (
    <Field
      helperText={helperText}
      errorMessage={errorMessage}
      required={required}
      disabled={disabled}
    >
      {(fieldProps) => (
        <Input
          {...fieldProps}
          {...rest}
          type={visible ? 'text' : 'password'}
          value={currentValue}
          variant={variant}
          state={errorMessage ? 'error' : undefined}
          size={size}
          disabled={disabled}
          ref={mergedRef}
          onChange={handleChange}
          floatingLabel={floatingLabel}
          floatingLabelId={fieldProps.id}
          endAdornment={
            <Flex gap={2}>
              {showClear && (
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={disabled}
                  className="text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                  aria-label="Clear"
                  tabIndex={-1}
                  data-test-id="password-field-clear-button"
                >
                  <XIcon size={config.iconSize} />
                </button>
              )}
              <button
                type="button"
                className="text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                onClick={() => setVisible(!visible)}
                disabled={disabled}
                aria-label={visible ? 'Hide password' : 'Show password'}
                tabIndex={-1}
                data-test-id="password-field-toggle"
              >
                {visible ? (
                  <EyeOffIcon size={config.iconSize} />
                ) : (
                  <EyeIcon size={config.iconSize} />
                )}
              </button>
            </Flex>
          }
          className={className}
          data-test-id="password-field-input"
        />
      )}
    </Field>
  );
}
