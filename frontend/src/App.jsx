import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import { useAuthStore } from './store/authStore';
import LoadingSpinner from './components/shared/LoadingSpinner';
import ErrorBoundary from './components/shared/ErrorBoundary';

const Home          = lazy(() => import('./pages/Home'));
const About         = lazy(() => import('./pages/About'));
const Meals         = lazy(() => import('./pages/Meals'));
const MealDetail    = lazy(() => import('./pages/MealDetail'));
const Pricing       = lazy(() => import('./pages/Pricing'));
const Contact       = lazy(() => import('./pages/Contact'));
const Login         = lazy(() => import('./pages/Login'));
const Signup        = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword  = lazy(() => import('./pages/ResetPassword'));
const Cart              = lazy(() => import('./pages/Cart'));
const Checkout          = lazy(() => import('./pages/Checkout'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const Dashboard         = lazy(() => import('./pages/Dashboard'));
const NotFound          = lazy(() => import('./pages/NotFound'));

const AdminDashboard       = lazy(() => import('./pages/admin/AdminDashboard'));
const ManageUsers          = lazy(() => import('./pages/admin/ManageUsers'));
const ManageMeals          = lazy(() => import('./pages/admin/ManageMeals'));
const ManageOrders         = lazy(() => import('./pages/admin/ManageOrders'));
const ManageSubscriptions  = lazy(() => import('./pages/admin/ManageSubscriptions'));

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin } = useAuthStore();
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin()) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          }}
        />
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/"          element={<Home />} />
              <Route path="/about"     element={<About />} />
              <Route path="/meals"     element={<Meals />} />
              <Route path="/meals/:id" element={<MealDetail />} />
              <Route path="/pricing"   element={<Pricing />} />
              <Route path="/contact"   element={<Contact />} />
              <Route path="/login"     element={<Login />} />
              <Route path="/signup"    element={<Signup />} />
              <Route path="/forgot-password"        element={<ForgotPassword />} />
              <Route path="/reset-password/:token"  element={<ResetPassword />} />
              <Route path="/cart"      element={<Cart />} />
              <Route path="/checkout"  element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/order-confirmation/:id" element={<ProtectedRoute><OrderConfirmation /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            </Route>
            <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
              <Route index                     element={<AdminDashboard />} />
              <Route path="users"              element={<ManageUsers />} />
              <Route path="meals"              element={<ManageMeals />} />
              <Route path="orders"             element={<ManageOrders />} />
              <Route path="subscriptions"      element={<ManageSubscriptions />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
