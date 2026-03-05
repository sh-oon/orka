import { Flex, Spinner } from '@a2a/ui';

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
