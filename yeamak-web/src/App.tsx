import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './pages/Login';
import { ThemeProvider } from './contexts/ThemeContext';
import { Register } from './pages/Register';
import { ClientDashboard } from './pages/ClientDashboard';
import { DietitianDashboard } from './pages/DietitianDashboard';
import { MealLogs } from './pages/MealLogs';
import { AddMealLog } from './pages/AddMealLog';
import { DietPlanPage } from './pages/DietPlan';
import { AppointmentsPage } from './pages/Appointments';
import { NewAppointment } from './pages/NewAppointment';
import { ProfilePage } from './pages/Profile';
import { ClientsList } from './pages/ClientsList';
import { ProgressPage } from './pages/Progress';
import { AddWeightLog } from './pages/AddWeightLog';
import { CreateDietPlan } from './pages/CreateDietPlan';
import { MessagesPage } from './pages/Messages';

// Protected Route Component
const ProtectedRoute: React.FC<{
  children: React.ReactElement;
  allowedRole?: string;
}> = ({ children, allowedRole }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    // Redirect to appropriate dashboard if role doesn't match
    return <Navigate to={user?.role === 'Dietitian' ? '/dietitian/dashboard' : '/client/dashboard'} replace />;
  }

  return children;
};

// Public Route Component (redirect if already logged in)
const PublicRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'Dietitian' ? '/dietitian/dashboard' : '/client/dashboard'} replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Client Routes */}
      <Route
        path="/client/dashboard"
        element={
          <ProtectedRoute allowedRole="Client">
            <ClientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/meal-logs"
        element={
          <ProtectedRoute allowedRole="Client">
            <MealLogs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/meal-logs/add"
        element={
          <ProtectedRoute allowedRole="Client">
            <AddMealLog />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/diet-plan"
        element={
          <ProtectedRoute allowedRole="Client">
            <DietPlanPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/appointments"
        element={
          <ProtectedRoute allowedRole="Client">
            <AppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/appointments/new"
        element={
          <ProtectedRoute allowedRole="Client">
            <NewAppointment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/profile"
        element={
          <ProtectedRoute allowedRole="Client">
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/progress"
        element={
          <ProtectedRoute allowedRole="Client">
            <ProgressPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/add-weight-log"
        element={
          <ProtectedRoute allowedRole="Client">
            <AddWeightLog />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/messages"
        element={
          <ProtectedRoute allowedRole="Client">
            <MessagesPage />
          </ProtectedRoute>
        }
      />

      {/* Dietitian Routes */}
      <Route
        path="/dietitian/dashboard"
        element={
          <ProtectedRoute allowedRole="Dietitian">
            <DietitianDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dietitian/clients"
        element={
          <ProtectedRoute allowedRole="Dietitian">
            <ClientsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dietitian/create-diet-plan"
        element={
          <ProtectedRoute allowedRole="Dietitian">
            <CreateDietPlan />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dietitian/messages"
        element={
          <ProtectedRoute allowedRole="Dietitian">
            <MessagesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dietitian/appointments"
        element={
          <ProtectedRoute allowedRole="Dietitian">
            <AppointmentsPage />
          </ProtectedRoute>
        }
      />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
