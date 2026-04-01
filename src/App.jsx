import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";

import ClientDashboard from "./pages/Client/ClientDashboard";
import CreateJobPage from "./pages/Client/CreateJobPage";
import JobDetailsPage from "./pages/Client/JobDetailsPage";
import ClientProfilePage from "./pages/Client/ClientProfilePage";
import PaymentsPage from "./pages/Client/PaymentsPage";
import ReviewsPage from "./pages/Client/ReviewsPage";
import ClientChatPage from "./pages/Client/ChatPage";

import WorkerDashboard from "./pages/Worker/WorkerDashboard";
import WorkerProfilePage from "./pages/Worker/WorkerProfilePage";
import PublicWorkerProfile from "./pages/Worker/PublicWorkerProfile";
import WorkerJobsPage from "./pages/Worker/WorkerJobsPage";
import WorkerEarningsPage from "./pages/Worker/WorkerEarningsPage";
import WorkerReviewsPage from "./pages/Worker/WorkerReviewsPage";
import WorkerChatPage from "./pages/Worker/ChatPage";

import AdminDashboard from "./pages/Admin/AdminDashboard";
import ApproveWorkersPage from "./pages/Admin/ApproveWorkersPage";
import ReportsPage from "./pages/Admin/ReportsPage";
import ReviewsApprovalPage from "./pages/Admin/ReviewsApprovalPage";
import PaymentsMonitorPage from "./pages/Admin/PaymentsMonitorPage";
import UsersManagementPage from "./pages/Admin/UsersManagementPage";

import NotFoundPage from "./pages/NotFoundPage";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Client */}
        <Route
          path="/client"
          element={
            <ProtectedRoute allowedRole="client">
              <ClientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/create-job"
          element={
            <ProtectedRoute allowedRole="client">
              <CreateJobPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/job/:jobId"
          element={
            <ProtectedRoute allowedRole="client">
              <JobDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/profile"
          element={
            <ProtectedRoute allowedRole="client">
              <ClientProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/payments"
          element={
            <ProtectedRoute allowedRole="client">
              <PaymentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/reviews"
          element={
            <ProtectedRoute allowedRole="client">
              <ReviewsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/chat/:jobId"
          element={
            <ProtectedRoute allowedRole="client">
              <ClientChatPage />
            </ProtectedRoute>
          }
        />

        {/* Worker */}
        <Route
          path="/worker"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/profile"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/public/:workerId"
          element={
            <ProtectedRoute allowedRoles={["worker", "client"]}>
              <PublicWorkerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/jobs"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerJobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/earnings"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerEarningsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/reviews"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerReviewsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/chat/:jobId"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerChatPage />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/approve-workers"
          element={
            <ProtectedRoute allowedRole="admin">
              <ApproveWorkersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRole="admin">
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reviews"
          element={
            <ProtectedRoute allowedRole="admin">
              <ReviewsApprovalPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payments"
          element={
            <ProtectedRoute allowedRole="admin">
              <PaymentsMonitorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRole="admin">
              <UsersManagementPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}