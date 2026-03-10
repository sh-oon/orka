'use client';

import { Text } from '@orka/ui';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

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
    <motion.div
      className="flex items-center gap-4 rounded-2xl bg-background px-4 py-3.5 transition-colors hover:bg-muted"
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className={`rounded-xl p-2.5 ${destructive ? 'bg-red-50' : 'bg-muted'}`}>
        <Icon
          size={18}
          className={destructive ? 'text-red-500' : 'text-muted-foreground'}
        />
      </div>
      <div className="min-w-0 flex-1">
        <Text
          as="p"
          typography="body-sm-medium"
          className={destructive ? 'text-red-600' : undefined}
        >
          {label}
        </Text>
        {description && (
          <Text
            as="p"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            {description}
          </Text>
        )}
      </div>
      <ChevronRight
        size={16}
        className="text-muted-foreground"
      />
    </motion.div>
  );

  if (to) {
    return (
      <Link
        href={to}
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
