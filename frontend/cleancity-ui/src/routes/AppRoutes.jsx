import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import CitizenDashboard from '../pages/CitizenDashboard.jsx';
import ReportComplaintPage from '../pages/ReportComplaintPage.jsx';
import ComplaintDetailsPage from '../pages/ComplaintDetailsPage.jsx';
import ManagerDashboard from '../pages/ManagerDashboard.jsx';
import AssignTeamPage from '../pages/AssignTeamPage.jsx';
import RouteOptimizationPage from '../pages/RouteOptimizationPage.jsx';
import AnalyticsDashboard from '../pages/AnalyticsDashboard.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import useAuth from '../hooks/useAuth.js';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'MANAGER' ? '/manager' : '/citizen'} replace />;
}

function GuestRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
      
      {/* Citizen Routes */}
      <Route 
        path="/citizen" 
        element={<ProtectedRoute role="CITIZEN"><CitizenDashboard /></ProtectedRoute>} 
      />
      <Route 
        path="/report" 
        element={<ProtectedRoute role="CITIZEN"><ReportComplaintPage /></ProtectedRoute>} 
      />
      
      {/* Shared Protected Routes */}
      <Route 
        path="/complaints/:id" 
        element={<ProtectedRoute><ComplaintDetailsPage /></ProtectedRoute>} 
      />
      <Route 
        path="/routes" 
        element={<ProtectedRoute><RouteOptimizationPage /></ProtectedRoute>} 
      />
      
      {/* Manager Routes */}
      <Route 
        path="/manager" 
        element={<ProtectedRoute role="MANAGER"><ManagerDashboard /></ProtectedRoute>} 
      />
      <Route 
        path="/assign" 
        element={<ProtectedRoute role="MANAGER"><AssignTeamPage /></ProtectedRoute>} 
      />
      
      <Route 
        path="/analytics" 
        element={<ProtectedRoute><AnalyticsDashboard /></ProtectedRoute>} 
      />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
