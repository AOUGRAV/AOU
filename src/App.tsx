import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Setup from './pages/Setup';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCourses from './pages/admin/AdminCourses';
import AdminAssignments from './pages/admin/AdminAssignments';
import AdminAttendance from './pages/admin/AdminAttendance';
import StudentCourses from './pages/student/StudentCourses';
import StudentAssignments from './pages/student/StudentAssignments';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--background)]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]"></div>
      </div>
    );
  }

  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

function AppRoutes() {
  const { session, profile } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={!session ? <Login /> : <Navigate to="/" replace />} />
      <Route path="/setup" element={<Setup />} />

      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />

        {/* Admin Routes */}
        {profile?.role === 'admin' && (
          <>
            <Route path="users" element={<AdminUsers />} />
            <Route path="admin/courses" element={<AdminCourses />} />
            <Route path="assignments" element={<AdminAssignments />} />
            <Route path="attendance" element={<AdminAttendance />} />
          </>
        )}

        {/* Supervisor Routes (Can be similar to Admin but limited) */}
        {profile?.role === 'supervisor' && (
          <>
            <Route path="attendance" element={<AdminAttendance />} />
            <Route path="assignments" element={<AdminAssignments />} />
          </>
        )}

        {/* Student Routes */}
        {profile?.role === 'student' && (
          <>
            <Route path="courses" element={<StudentCourses />} />
            <Route path="timetable" element={<StudentCourses />} />
            <Route path="assignments" element={<StudentAssignments />} />
            {/* For student attendance view, we can reuse or create a specific view if needed. For now, let's omit or use a simple view placeholder if needed. */}
          </>
        )}
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
