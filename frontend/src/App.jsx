import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import ProvidersPage from './pages/ProvidersPage';
import ProviderProfilePage from './pages/ProviderProfilePage';
import BookingPage from './pages/BookingPage';
import UserDashboard from './pages/UserDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { NotFoundPage, UnauthorizedPage } from './pages/ErrorPages';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:id" element={<ServiceDetailPage />} />
          <Route path="/providers" element={<ProvidersPage />} />
          <Route path="/providers/:id" element={<ProviderProfilePage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Guest-only Routes (redirect if logged in) */}
          <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

          {/* User Dashboard (any authenticated user) */}
          <Route path="/dashboard/*" element={
            <ProtectedRoute allowedRoles={['user', 'provider', 'admin']}>
              <UserDashboard />
            </ProtectedRoute>
          } />

          {/* Booking Page (users only) */}
          <Route path="/book/:id" element={
            <ProtectedRoute allowedRoles={['user', 'admin']}>
              <BookingPage />
            </ProtectedRoute>
          } />

          {/* Provider Dashboard */}
          <Route path="/provider/*" element={
            <ProtectedRoute allowedRoles={['provider', 'admin']}>
              <ProviderDashboard />
            </ProtectedRoute>
          } />

          {/* Admin Dashboard */}
          <Route path="/admin/*" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
