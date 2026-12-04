import {
  LandingPage,
  SignInPage,
  SignUpPage,
  ForgotPasswordPage,
  VerifyOtpPage,
  ResetPasswordPage,
  DashboardPage,
  AuditsPage,
  FindingsPage,
  FindingFormPage,
  FindingDetailPage,
  CapaPage,
  CreateCapaPage,
  CapaDetailPage,
  SpcAnalysisPage,
  SpcHistoryPage,
  SpcResultDetailPage,
  UsersPage,
  IsoStandardsPage,
  DepartmentsPage,
  ChecklistTemplatesPage,
  SpcUnitsPage,
  RecentChangesPage,
  UsersActivityPage,
  UserOverviewPage,
  ProfilePage,
  EditProfilePage,
  SystemConfigurationPage,
  CreateAuditPlanPage,
  AuditChecklistPage,
  AuditReportPreviewPage,
} from './lazy_pages';
import { Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
// Layout & Route Protection
import AppLayout from '../shared/components/layout/app_layout';
import ProtectedRoute from '../shared/components/protected_route';
import PublicOnlyRoute from '../shared/components/public_only_route';
import RoleRoute from '../shared/components/role_route';
import { ROLES } from '../shared/utils/role';
// Auth Pages
// Main Feature Pages



const router = createBrowserRouter([
  // Hanya untuk yang belum login

  { path: '/', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><LandingPage /></Suspense> },

  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><SignInPage /></Suspense> },
      { path: '/signup', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><SignUpPage /></Suspense> },
    ],
  },
  { path: '/forgot-password', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><ForgotPasswordPage /></Suspense> },
  { path: '/verify-otp', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><VerifyOtpPage /></Suspense> },
  { path: '/verify_otp', element: <Navigate to="/verify-otp" replace /> },
  { path: '/reset-password', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><ResetPasswordPage /></Suspense> },

  {
    element: <ProtectedRoute />,
    children: [
      {
        // path: '/app',
        element: <AppLayout />,
        children: [
          // { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><DashboardPage /></Suspense> },
          { path: '/audits', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><AuditsPage /></Suspense> },
          { path: '/findings', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><FindingsPage /></Suspense> },
          { path: '/findings/new', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><FindingFormPage mode="create" /></Suspense> },
          { path: '/findings/:id', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><FindingDetailPage /></Suspense> },
          { path: '/findings/:id/edit', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><FindingFormPage mode="edit" /></Suspense> },
          { path: '/capa', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><CapaPage /></Suspense> },
          {
            // Create CAPA hanya untuk Admin, Quality Manager, dan Auditor Internal (Auditee tidak bisa bikin CAPA)
            element: <RoleRoute allow={[ROLES.Admin, ROLES.QualityManager, ROLES.AuditorInternal]} redirectTo="/capa" />,
            children: [
              { path: '/capa/new', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><CreateCapaPage /></Suspense> },
            ],
          },
          { path: '/capa/:id', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><CapaDetailPage /></Suspense> },
          { path: '/spc-analysis', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><SpcAnalysisPage /></Suspense> },
          { path: '/spc-analysis/history', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><SpcHistoryPage /></Suspense> },
          { path: '/spc-analysis/history/:id', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><SpcResultDetailPage /></Suspense> },
          { path: '/profile', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><ProfilePage /></Suspense> },
          { path: '/profile/edit', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><EditProfilePage /></Suspense> },
          {
            // Create/edit audit plan hanya untuk Admin & Quality Manager
            element: <RoleRoute allow={[ROLES.Admin, ROLES.QualityManager]} redirectTo="/audits" />,
            children: [
              { path: '/audits/new', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><CreateAuditPlanPage /></Suspense> },
              { path: '/audits/:planId/edit', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><CreateAuditPlanPage /></Suspense> },
            ],
          },
          { path: '/audits/:planId/schedule/:scheduleId/checklist',element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><AuditChecklistPage /></Suspense>},
          { path: '/audits/:planId/schedule/:scheduleId/report', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><AuditReportPreviewPage /></Suspense> },
          {
            element: <RoleRoute allow={[ROLES.Admin]} redirectTo="/dashboard" />,
            children: [
              { path: '/users', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><UsersPage /></Suspense> },
              { path: '/iso-standards', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><IsoStandardsPage /></Suspense> },
              { path: '/departments', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><DepartmentsPage /></Suspense> },
              { path: '/templates', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><ChecklistTemplatesPage /></Suspense> },
              { path: '/spc-units', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><SpcUnitsPage /></Suspense> },
              { path: '/recent-changes', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><RecentChangesPage /></Suspense> },
              { path: '/users-activity', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><UsersActivityPage /></Suspense> },
              { path: '/user-overview/:userId', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><UserOverviewPage /></Suspense> },
              { path: '/user-overview', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><UserOverviewPage /></Suspense> },
              { path: '/settings', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><SystemConfigurationPage /></Suspense> },
              { path: '/system-configuration', element: <Suspense fallback={<div role="status" className="p-6 text-slate-500">Loading...</div>}><SystemConfigurationPage /></Suspense> },
            ],
          },
        ],
      },
    ],
  },

  { path: '*', element: <Navigate to="/login" replace /> },
]);

export default router;