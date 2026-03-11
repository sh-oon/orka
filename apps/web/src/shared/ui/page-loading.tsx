import { Flex, Spinner } from '@orka/ui';

export function PageLoading() {
  return (
    <Flex
      align="center"
      justify="center"
      className="py-20"
      data-test-id="page-loading"
    >
      <Spinner size="lg" />
    </Flex>
  );
}
