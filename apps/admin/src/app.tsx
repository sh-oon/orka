import { lazy, Suspense } from 'react';
import { Spinner } from '@orka/ui';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { ErrorBoundary } from '@/shared/error-boundary';
import { useAuthStore } from '@/stores/auth';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';
import './app.css';

const LoginPage = lazy(() => import('@/pages/auth/login').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('@/pages/auth/register').then((m) => ({ default: m.RegisterPage }))
);
const DashboardPage = lazy(() =>
  import('@/pages/dashboard').then((m) => ({ default: m.DashboardPage }))
);
const AgentsPage = lazy(() =>
  import('@/pages/dashboard/agents').then((m) => ({ default: m.AgentsPage }))
);
const AgentConversationPage = lazy(() =>
  import('@/pages/dashboard/agents/conversation').then((m) => ({
    default: m.AgentConversationPage,
  }))
);
const AgentDetailPage = lazy(() =>
  import('@/pages/dashboard/agents/detail').then((m) => ({
    default: m.AgentDetailPage,
  }))
);
const ChatHubPage = lazy(() =>
  import('@/pages/dashboard/chat').then((m) => ({ default: m.ChatHubPage }))
);
const PlansPage = lazy(() =>
  import('@/pages/dashboard/plans').then((m) => ({ default: m.PlansPage }))
);
const CreatePlanPage = lazy(() =>
  import('@/pages/dashboard/plans/create').then((m) => ({
    default: m.CreatePlanPage,
  }))
);
const PlanDetailPage = lazy(() =>
  import('@/pages/dashboard/plans/detail').then((m) => ({
    default: m.PlanDetailPage,
  }))
);
const SDUIPage = lazy(() =>
  import('@/pages/dashboard/sdui').then((m) => ({ default: m.SDUIPage }))
);
const ApiKeysPage = lazy(() =>
  import('@/pages/dashboard/settings/api-keys').then((m) => ({
    default: m.ApiKeysPage,
  }))
);
const TasksPage = lazy(() =>
  import('@/pages/dashboard/tasks').then((m) => ({ default: m.TasksPage }))
);
const TaskDetailPage = lazy(() =>
  import('@/pages/dashboard/tasks/detail').then((m) => ({
    default: m.TaskDetailPage,
  }))
);
const UsersPage = lazy(() =>
  import('@/pages/dashboard/users').then((m) => ({ default: m.UsersPage }))
);

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div
            className="flex items-center justify-center py-20"
            data-test-id="page-loading"
          >
            <Spinner size="md" />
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
