import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import AppLayout from './AppLayout';
import ProtectedRoute from './ProtectedRoute';

// Lazy-loaded pages
const LandingPage    = lazy(() => import('../features/landing/LandingPage'));
const LoginPage      = lazy(() => import('../features/auth/LoginPage'));
const RegisterPage   = lazy(() => import('../features/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../features/auth/ForgotPasswordPage'));
const BlogPage       = lazy(() => import('../features/landing/BlogPage'));
const CareersPage    = lazy(() => import('../features/landing/CareersPage'));
const ContactPage    = lazy(() => import('../features/landing/ContactPage'));
const DashboardPage  = lazy(() => import('../features/dashboard/DashboardPage'));
const LeadsPage      = lazy(() => import('../features/leads/LeadsPage'));
const CustomersPage  = lazy(() => import('../features/customers/CustomersPage'));
const PipelinePage   = lazy(() => import('../features/pipeline/PipelinePage'));
const ActivitiesPage = lazy(() => import('../features/activities/ActivitiesPage'));
const AnalyticsPage  = lazy(() => import('../features/analytics/AnalyticsPage'));
const AIPage         = lazy(() => import('../features/ai/AIPage'));
const SettingsPage   = lazy(() => import('../features/settings/SettingsPage'));

const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      <p className="text-text-secondary text-sm">Loading...</p>
    </div>
  </div>
);

// Minimal stub page for privacy/terms while full legal copy is being drafted
const StubPage = ({ title, body }) => (
  <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-24 text-center">
    <h1 className="text-3xl font-bold text-text-primary mb-4">{title}</h1>
    <p className="text-text-secondary max-w-lg">{body}</p>
    <a href="/" className="btn-primary mt-8">← Back to home</a>
  </div>
);

const wrap = (el) => <Suspense fallback={<PageLoader />}>{el}</Suspense>;

const router = createBrowserRouter([
  { path: '/',          element: wrap(<LandingPage />) },
  { path: '/login',     element: wrap(<LoginPage />) },
  { path: '/register',  element: wrap(<RegisterPage />) },
  { path: '/forgot-password', element: wrap(<ForgotPasswordPage />) },
  { path: '/blog',      element: wrap(<BlogPage />) },
  { path: '/careers',   element: wrap(<CareersPage />) },
  { path: '/contact',   element: wrap(<ContactPage />) },
  { path: '/privacy',   element: <StubPage title="Privacy Policy" body="Full privacy policy coming soon. In short: we never sell your data and you can delete your account at any time. Email hello@salesverse.ai with any questions." /> },
  { path: '/terms',     element: <StubPage title="Terms of Service" body="Full terms of service coming soon. Contact hello@salesverse.ai with any questions." /> },
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true,        element: <Navigate to="/app/dashboard" replace /> },
      { path: 'dashboard',  element: wrap(<DashboardPage />) },
      { path: 'leads',      element: wrap(<LeadsPage />) },
      { path: 'customers',  element: wrap(<CustomersPage />) },
      { path: 'pipeline',   element: wrap(<PipelinePage />) },
      { path: 'activities', element: wrap(<ActivitiesPage />) },
      { path: 'analytics',  element: wrap(<AnalyticsPage />) },
      { path: 'ai',         element: wrap(<AIPage />) },
      { path: 'settings',   element: wrap(<SettingsPage />) },
    ],
  },
  // Legacy route redirects
  { path: '/dashboard',  element: <Navigate to="/app/dashboard" replace /> },
  { path: '/leads',      element: <Navigate to="/app/leads" replace /> },
  { path: '/customers',  element: <Navigate to="/app/customers" replace /> },
  { path: '/pipeline',   element: <Navigate to="/app/pipeline" replace /> },
  { path: '/activities', element: <Navigate to="/app/activities" replace /> },
  { path: '/analytics',  element: <Navigate to="/app/analytics" replace /> },
  { path: '/ai',         element: <Navigate to="/app/ai" replace /> },
  { path: '/settings',   element: <Navigate to="/app/settings" replace /> },
  {
    path: '*',
    element: (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-4">
        <p className="font-display text-6xl font-bold text-text-primary mb-2">404</p>
        <p className="text-text-secondary mb-6">Page not found</p>
        <a href="/" className="btn-primary">Go Home</a>
      </div>
    ),
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
