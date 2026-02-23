import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { LoginPage } from '@/pages/auth/login';
import { RegisterPage } from '@/pages/auth/register';
import { DashboardPage } from '@/pages/dashboard';
import { AgentsPage } from '@/pages/dashboard/agents';
import { NewAgentPage } from '@/pages/dashboard/agents/new';
import { AgentDetailPage } from '@/pages/dashboard/agents/detail';
import { EditAgentPage } from '@/pages/dashboard/agents/edit';
import { TasksPage } from '@/pages/dashboard/tasks';
import { TaskDetailPage } from '@/pages/dashboard/tasks/detail';
import { ApiKeysPage } from '@/pages/dashboard/settings/api-keys';
import { SDUIPage } from '@/pages/dashboard/sdui';
import './app.css';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center text-gray-500"
        data-test-id="auth-loading"
      >
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected dashboard routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="agents" element={<AgentsPage />} />
        <Route path="agents/new" element={<NewAgentPage />} />
        <Route path="agents/:id" element={<AgentDetailPage />} />
        <Route path="agents/:id/edit" element={<EditAgentPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="tasks/:id" element={<TaskDetailPage />} />
        <Route path="settings/api-keys" element={<ApiKeysPage />} />
        <Route path="sdui/:screenId" element={<SDUIPage />} />
      </Route>

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
