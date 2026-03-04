import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { LoginPage } from '@/pages/auth/login';
import { RegisterPage } from '@/pages/auth/register';
import { DashboardPage } from '@/pages/dashboard';
import { AgentsPage } from '@/pages/dashboard/agents';
import { AgentConversationPage } from '@/pages/dashboard/agents/conversation';
import { AgentDetailPage } from '@/pages/dashboard/agents/detail';
import { ChatHubPage } from '@/pages/dashboard/chat';
import { PlansPage } from '@/pages/dashboard/plans';
import { CreatePlanPage } from '@/pages/dashboard/plans/create';
import { PlanDetailPage } from '@/pages/dashboard/plans/detail';
import { SDUIPage } from '@/pages/dashboard/sdui';
import { ApiKeysPage } from '@/pages/dashboard/settings/api-keys';
import { TasksPage } from '@/pages/dashboard/tasks';
import { TaskDetailPage } from '@/pages/dashboard/tasks/detail';
import { UsersPage } from '@/pages/dashboard/users';
import { ErrorBoundary } from '@/shared/error-boundary';
import { useAuthStore } from '@/stores/auth';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';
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
          path="chat"
          element={
            <SuspenseWrapper>
              <ChatHubPage />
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
          path="agents/:id"
          element={
            <SuspenseWrapper>
              <AgentDetailPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="agents/:id/conversation"
          element={
            <SuspenseWrapper>
              <AgentConversationPage />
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
          path="plans"
          element={
            <SuspenseWrapper>
              <PlansPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="plans/create"
          element={
            <SuspenseWrapper>
              <CreatePlanPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="plans/:id"
          element={
            <SuspenseWrapper>
              <PlanDetailPage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="users"
          element={
            <SuspenseWrapper>
              <UsersPage />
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
