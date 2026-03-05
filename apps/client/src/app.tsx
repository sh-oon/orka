import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ActivityPage } from '@/features/activity/pages/activity-page';
import { TaskDetailPage } from '@/features/activity/pages/task-detail-page';
import { ChatPage } from '@/features/chat/pages/chat-page';
// Feature pages
import { HomePage } from '@/features/home/pages/home-page';
import { NewTaskPage } from '@/features/new-task/pages/new-task-page';
import { LoginPage } from '@/features/profile/pages/login-page';
import { PlanPage } from '@/features/profile/pages/plan-page';
import { ProfilePage } from '@/features/profile/pages/profile-page';
import { RegisterPage } from '@/features/profile/pages/register-page';
import { SettingsPage } from '@/features/profile/pages/settings-page';
import { AgentDetailPage } from '@/features/store/pages/agent-detail-page';
import { StorePage } from '@/features/store/pages/store-page';
import { AppLayout } from '@/layouts/app-layout';
import { useWebViewBridge } from '@/lib/use-webview-bridge';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';
import { useAuthStore } from '@/stores/auth';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';
import './app.css';

// ---------------------------------------------------------------------------
// Guards
// ---------------------------------------------------------------------------

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);

  if (isLoading) {
    return <PageLoading />;
  }

  if (user) {
    return (
      <Navigate
        to="/"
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
    return <PageLoading />;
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

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

export function App() {
  useWebViewBridge();

  return (
    <Routes>
      {/* Guest-only routes (no bottom nav) */}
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

      {/* Full-screen pages (no bottom nav) */}
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <SuspenseWrapper>
              <ChatPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        }
      />
      <Route
        path="/new-task"
        element={
          <ProtectedRoute>
            <NewTaskPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/activity/:id"
        element={
          <ProtectedRoute>
            <SuspenseWrapper>
              <TaskDetailPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        }
      />
      <Route
        path="/store/:id"
        element={
          <ProtectedRoute>
            <SuspenseWrapper>
              <AgentDetailPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        }
      />

      {/* Tabbed layout (with bottom nav) */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={<HomePage />}
        />
        <Route
          path="activity"
          element={<ActivityPage />}
        />
        <Route
          path="store"
          element={
            <SuspenseWrapper>
              <StorePage />
            </SuspenseWrapper>
          }
        />
        <Route
          path="profile"
          element={<ProfilePage />}
        />
        <Route
          path="profile/plan"
          element={<PlanPage />}
        />
        <Route
          path="profile/settings"
          element={<SettingsPage />}
        />
      </Route>

      {/* Catch-all */}
      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  );
}
