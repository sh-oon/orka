import type { ReactNode } from 'react';
import { Flex, Text } from '@orka/ui';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  backHref: string;
  rightSlot?: ReactNode;
  className?: string;
  'data-test-id'?: string;
}

export function PageHeader({
  title,
  backHref,
  rightSlot,
  className,
  'data-test-id': testId,
}: PageHeaderProps) {
  return (
    <Flex
      as="header"
      align="center"
      gap={3}
      className={className}
      data-test-id={testId ?? 'page-header'}
    >
      <Link
        to={backHref}
        className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
        aria-label="뒤로 가기"
        data-test-id="page-header-back"
      >
        <ArrowLeft size={20} />
      </Link>
      <Text
        as="h1"
        typography="body-sm-bold"
      >
        {title}
      </Text>
      {rightSlot && <div className="ml-auto">{rightSlot}</div>}
    </Flex>
  );
}
