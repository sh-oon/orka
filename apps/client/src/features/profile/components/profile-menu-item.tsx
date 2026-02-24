import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProfileMenuItemProps {
  to?: string;
  icon: LucideIcon;
  label: string;
  description?: string;
  onClick?: () => void;
  destructive?: boolean;
}

export function ProfileMenuItem({
  to,
  icon: Icon,
  label,
  description,
  onClick,
  destructive,
}: ProfileMenuItemProps) {
  const content = (
    <div className="flex items-center gap-4 rounded-2xl bg-white px-4 py-3.5 transition-colors hover:bg-slate-50">
      <div
        className={`rounded-xl p-2.5 ${destructive ? 'bg-red-50' : 'bg-slate-100'}`}
      >
        <Icon
          size={18}
          className={destructive ? 'text-red-500' : 'text-slate-600'}
        />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-medium ${destructive ? 'text-red-600' : 'text-slate-900'}`}
        >
          {label}
        </p>
        {description && <p className="text-[11px] text-slate-400">{description}</p>}
      </div>
      <ChevronRight
        size={16}
        className="text-slate-300"
      />
    </div>
  );

  if (to) {
    return (
      <Link
        to={to}
        data-test-id={`profile-menu-${label}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left"
      data-test-id={`profile-menu-${label}`}
    >
      {content}
    </button>
  );
}
