import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { useAuthStore } from '@/stores/auth';
import { ErrorBoundary } from '@/shared/error-boundary';
import { LoginPage } from '@/pages/auth/login';
import { RegisterPage } from '@/pages/auth/register';
import { DashboardPage } from '@/pages/dashboard';
import { AgentsPage } from '@/pages/dashboard/agents';
import { AgentDetailPage } from '@/pages/dashboard/agents/detail';
import { EditAgentPage } from '@/pages/dashboard/agents/edit';
import { NewAgentPage } from '@/pages/dashboard/agents/new';
import { SDUIPage } from '@/pages/dashboard/sdui';
import { ApiKeysPage } from '@/pages/dashboard/settings/api-keys';
import { TasksPage } from '@/pages/dashboard/tasks';
import { TaskDetailPage } from '@/pages/dashboard/tasks/detail';
import './app.css';

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div
            className="flex items-center justify-center py-20 text-gray-500"
            data-test-id="page-loading"
          >
            Loading...
          </div>
        }
      >
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);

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

  if (user) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  return <>{children}</>;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);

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
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return <>{children}</>;
}

export function App() {
  return (
    <Routes>
      {/* Guest-only routes */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />

      {/* Protected dashboard routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <SuspenseWrapper>
              <DashboardPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="agents"
          element={
            <SuspenseWrapper>
              <AgentsPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="agents/new"
          element={
            <SuspenseWrapper>
              <NewAgentPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="agents/:id"
          element={
            <SuspenseWrapper>
              <AgentDetailPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="agents/:id/edit"
          element={
            <SuspenseWrapper>
              <EditAgentPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="tasks"
          element={
            <SuspenseWrapper>
              <TasksPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="tasks/:id"
          element={
            <SuspenseWrapper>
              <TaskDetailPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="settings/api-keys"
          element={
            <SuspenseWrapper>
              <ApiKeysPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="sdui/:screenId"
          element={
            <SuspenseWrapper>
              <SDUIPage />
            </SuspenseWrapper>
          }
        />
      </Route>

      {/* Default redirect */}
      <Route
        path="*"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />
    </Routes>
  );
}
