import { Input, type InputProps } from '@a2a/ui';

interface LabeledInputProps extends InputProps {
  label?: string;
}

export function LabeledInput({ label, id, ...props }: LabeledInputProps) {
  if (!label)
    return (
      <Input
        id={id}
        {...props}
      />
    );
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <Input
        id={id}
        {...props}
      />
    </div>
  );
}
