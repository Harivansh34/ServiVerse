
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import PublicNavbar from './components/PublicNavbar';
import { AuthProvider, useAuth } from './context/AuthContext';

import { LoginPage, RegisterPage } from './pages/AuthPages';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

import PublicHomePage from './pages/PublicHomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

import {
  ProviderDashboard,
  ProviderProfile,
  EditProviderProfile,
  MyServices,
  BookingRequests,
  BookingDetails as ProviderBookingDetails,
  BookingHistory,
} from './pages/ProviderPages';

import {
  AdminDashboard,
  ManageUsers,
  ManageProviders,
  ManageServices,
  ManageBookings,
  AdminProfile,
} from './pages/AdminPages';

import {
  CustomerServices,
  CustomerServiceProviders,
  CustomerBookService,
  CustomerBookings,
} from './pages/CustomerPages';

import Dashboard from './pages/Dashboard';
import ServiceListing from './pages/ServiceListing';
import SearchServices from './pages/SearchServices';
import ProviderListing from './pages/ProviderListing';
import ProviderDetails from './pages/ProviderDetails';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';
import CustomerBookingDetails from './pages/BookingDetails';
import Profile from './pages/Profile';
import Review from './pages/Review';
import EditAccountProfile from './pages/EditAccountProfile';

import { LoadingState } from './components/Feedback';

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingState label="Loading your account..." />;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const destination =
    user.role === 'customer'
      ? '/customer/dashboard'
      : `/${user.role}`;

  return <Navigate to={destination} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* PUBLIC PAGES */}
      <Route path="/" element={<PublicHomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* PUBLIC SERVICE BROWSING */}
      <Route path="/services" element={<ServiceListing />} />
      <Route path="/search" element={<SearchServices />} />
      <Route path="/providers" element={<ProviderListing />} />
      <Route path="/providers/:id" element={<ProviderDetails />} />

      {/* AUTHENTICATION */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* PROTECTED APPLICATION */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>

          <Route path="/dashboard" element={<HomeRedirect />} />
          <Route path="/account/edit-profile" element={<EditAccountProfile />} />

          {/* CUSTOMER PAGES */}
          <Route element={<ProtectedRoute roles={['customer']} />}>
            <Route path="/customer/dashboard" element={<Dashboard />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/booking/:id" element={<CustomerBookingDetails />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/reviews" element={<Review />} />

            <Route path="/customer" element={<CustomerServices />} />
            <Route
              path="/customer/services/:id"
              element={<CustomerServiceProviders />}
            />
            <Route
              path="/customer/book/:providerId/:serviceId"
              element={<CustomerBookService />}
            />
            <Route path="/customer/bookings" element={<CustomerBookings />} />
          </Route>

          {/* PROVIDER PAGES */}
          <Route element={<ProtectedRoute roles={['provider']} />}>
            <Route path="/provider" element={<ProviderDashboard />} />
            <Route path="/provider/profile" element={<ProviderProfile />} />
            <Route
              path="/provider/profile/edit"
              element={<EditProviderProfile />}
            />
            <Route path="/provider/services" element={<MyServices />} />
            <Route path="/provider/requests" element={<BookingRequests />} />
            <Route
              path="/provider/booking/:id"
              element={<ProviderBookingDetails />}
            />
            <Route path="/provider/history" element={<BookingHistory />} />
          </Route>

          {/* ADMIN PAGES */}
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/admin/providers" element={<ManageProviders />} />
            <Route path="/admin/services" element={<ManageServices />} />
            <Route path="/admin/bookings" element={<ManageBookings />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
          </Route>

        </Route>
      </Route>

      {/* UNKNOWN URLS */}
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

function ApplicationShell() {
  const location = useLocation();

  let activePage = '';

  if (location.pathname === '/') activePage = 'home';
  else if (location.pathname.startsWith('/services') ||
           location.pathname.startsWith('/search')) activePage = 'services';
  else if (location.pathname.startsWith('/providers')) activePage = 'providers';
  else if (location.pathname === '/about') activePage = 'about';
  else if (location.pathname === '/contact') activePage = 'contact';
  else if (location.pathname === '/login') activePage = 'login';
  else if (location.pathname === '/register') activePage = 'register';

  return (
    <div className="application-root">
      <PublicNavbar activePage={activePage} />
      <AppRoutes />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ApplicationShell />
    </AuthProvider>
  );
}
