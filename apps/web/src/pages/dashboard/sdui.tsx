import { useParams } from 'react-router-dom';
import { useSduiScreen } from '@/queries';
import { SDUIRenderer } from '@/shared/sdui/sdui-renderer';

export function SDUIPage() {
  const { screenId } = useParams<{ screenId: string }>();
  const { data: screen } = useSduiScreen(screenId!);

  return (
    <div
      className="space-y-4"
      data-test-id="sdui-screen"
    >
      <h1 className="text-2xl font-bold text-gray-900">{screen.title}</h1>
      <SDUIRenderer component={screen.root} />
    </div>
  );
}
