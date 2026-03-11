import { icons, type LucideProps } from 'lucide-react';

export type IconName = keyof typeof icons;

export type IconComponentProps = LucideProps & { name: IconName };

export function Icon({ name, ...props }: IconComponentProps) {
  const LucideIcon = icons[name];
  if (!LucideIcon) return null;
  return (
    <LucideIcon
      aria-hidden="true"
      {...props}
    />
  );
}
