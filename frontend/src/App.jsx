import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import QueryBuilderPage from './pages/QueryBuilderPage';
import CreateQueryPage from './pages/CreateQueryPage';
import EditQueryPage from './pages/EditQueryPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ModulesPage from './pages/ModulesPage';
import ProfilePage from './pages/ProfilePage';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isLoading, user } = useAuthStore();
  if (isLoading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const LoadingScreen = () => (
  <div className="min-h-screen bg-ink-950 flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 border-2 border-acid-400/30 border-t-acid-400 rounded-full animate-spin" />
      <p className="text-ink-400 font-display text-sm">Loading...</p>
    </div>
  </div>
);

export default function App() {
  const { init, isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => { init(); }, []);

  if (isLoading) return <LoadingScreen />;

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
      <Route path="/register" element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<HomePage />} />
        <Route path="builder/:id" element={<QueryBuilderPage />} />
        <Route path="queries/new" element={<ProtectedRoute adminOnly><CreateQueryPage /></ProtectedRoute>} />
        <Route path="queries/:id/edit" element={<ProtectedRoute adminOnly><EditQueryPage /></ProtectedRoute>} />
        <Route path="analytics" element={<ProtectedRoute adminOnly><AnalyticsPage /></ProtectedRoute>} />
        <Route path="modules" element={<ProtectedRoute adminOnly><ModulesPage /></ProtectedRoute>} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
