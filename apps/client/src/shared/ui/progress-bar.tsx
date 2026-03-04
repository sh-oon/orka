interface ProgressBarProps {
  value: number;
  className?: string;
}

export function ProgressBar({ value, className = 'bg-primary' }: ProgressBarProps) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={`h-full transition-all duration-1000 ease-out ${className}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
