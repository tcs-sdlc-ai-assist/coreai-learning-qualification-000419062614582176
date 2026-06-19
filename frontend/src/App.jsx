import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/common/ToastProvider';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProgramListPage = lazy(() => import('./pages/ProgramListPage'));
const ProgramFormPage = lazy(() => import('./pages/ProgramFormPage'));
const PolicyListPage = lazy(() => import('./pages/PolicyListPage'));
const PolicyFormPage = lazy(() => import('./pages/PolicyFormPage'));
const PolicyVersionHistoryPage = lazy(() => import('./pages/PolicyVersionHistoryPage'));
const EvidenceUploadPage = lazy(() => import('./pages/EvidenceUploadPage'));
const ExceptionQueuePage = lazy(() => import('./pages/ExceptionQueuePage'));
const ExportPage = lazy(() => import('./pages/ExportPage'));
const AuditLogPage = lazy(() => import('./pages/AuditLogPage'));

function SuspenseWrapper({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            index: true,
            element: (
              <SuspenseWrapper>
                <DashboardPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'programs',
            element: (
              <SuspenseWrapper>
                <ProgramListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'programs/new',
            element: (
              <SuspenseWrapper>
                <ProgramFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'programs/:id/edit',
            element: (
              <SuspenseWrapper>
                <ProgramFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'policies',
            element: (
              <SuspenseWrapper>
                <PolicyListPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'policies/new',
            element: (
              <SuspenseWrapper>
                <PolicyFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'policies/:id/edit',
            element: (
              <SuspenseWrapper>
                <PolicyFormPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'policies/:id/versions',
            element: (
              <SuspenseWrapper>
                <PolicyVersionHistoryPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'evidence/upload',
            element: (
              <SuspenseWrapper>
                <EvidenceUploadPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'exceptions',
            element: (
              <SuspenseWrapper>
                <ExceptionQueuePage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'export',
            element: (
              <SuspenseWrapper>
                <ExportPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: 'audit',
            element: (
              <SuspenseWrapper>
                <AuditLogPage />
              </SuspenseWrapper>
            ),
          },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AuthProvider>
  );
}