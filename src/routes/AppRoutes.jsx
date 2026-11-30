import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

// Layouts
import { PublicLayout } from '../layouts/PublicLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';

// Public Pages
import { LandingPage } from '../pages/public/LandingPage';
import { TrackCasePage } from '../pages/public/TrackCasePage';
import { SafetyGuidelinesPage } from '../pages/public/SafetyGuidelinesPage';
import { ContactPage } from '../pages/public/ContactPage';

// Auth Pages
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { AccessDeniedPage } from '../pages/auth/AccessDeniedPage';
import { NotFoundPage } from '../pages/NotFoundPage';

// Citizen Pages (Single Unified Page)
import { CitizenOverview } from '../pages/citizen/CitizenOverview';

// Officer Pages (Single Unified Page)
import { OfficerOverview } from '../pages/officer/OfficerOverview';

// Supervisor Pages (Kept As Is)
import { SupervisorOverview } from '../pages/supervisor/SupervisorOverview';
import { StationCasesPage } from '../pages/supervisor/StationCasesPage';
import { AvailableReportsPage } from '../pages/officer/AvailableReportsPage';
import { AssignCasesPage } from '../pages/supervisor/AssignCasesPage';
import { StationOfficersPage } from '../pages/supervisor/StationOfficersPage';
import { SupervisorAnalyticsPage } from '../pages/supervisor/SupervisorAnalyticsPage';
import { SupervisorEscalationsPage } from '../pages/supervisor/SupervisorEscalationsPage';

// Protected Route Guard
const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full">
          <LoadingSkeleton lines={5} />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
};

// Report Redirect Guard: Requires user to sign in first before reporting
const ReportRedirect = () => {
  const { user, role } = useAuth();
  if (user && role === 'citizen') {
    return <Navigate to="/citizen" replace />;
  }
  return (
    <Navigate
      to="/login"
      state={{ from: { pathname: '/citizen' }, message: 'Citizen sign-in is required to report a crime. Please sign in or register below.' }}
      replace
    />
  );
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* 1. Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/how-it-works" element={<Navigate to="/#how-it-works" replace />} />
        <Route path="/safety-guidelines" element={<SafetyGuidelinesPage />} />
        <Route path="/track" element={<TrackCasePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/report" element={<ReportRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/access-denied" element={<AccessDeniedPage />} />
      </Route>

      {/* 2. Citizen Dashboard: Single Unified Page */}
      <Route
        path="/citizen"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CitizenOverview />} />
        <Route path="*" element={<Navigate to="/citizen" replace />} />
      </Route>

      {/* 3. Police Officer Dashboard: Single Unified Page */}
      <Route
        path="/officer"
        element={
          <ProtectedRoute allowedRoles={['officer']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OfficerOverview />} />
        <Route path="*" element={<Navigate to="/officer" replace />} />
      </Route>

      {/* 4. Police Station Supervisor Dashboard Routes (Kept As Is) */}
      <Route
        path="/supervisor"
        element={
          <ProtectedRoute allowedRoles={['supervisor']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SupervisorOverview />} />
        <Route path="cases" element={<StationCasesPage />} />
        <Route path="unassigned" element={<AvailableReportsPage />} />
        <Route path="assign" element={<AssignCasesPage />} />
        <Route path="officers" element={<StationOfficersPage />} />
        <Route path="analytics" element={<SupervisorAnalyticsPage />} />
        <Route path="escalations" element={<SupervisorEscalationsPage />} />
      </Route>

      {/* Admin routes redirect to login */}
      <Route path="/admin/*" element={<Navigate to="/login" replace />} />

      {/* Catch-all Not Found Route */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};
