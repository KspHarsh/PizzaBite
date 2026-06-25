/**
 * App.jsx – Root application component with routing and context providers.
 */
import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { FiMenu, FiX } from 'react-icons/fi';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { ProtectedRoute, AdminRoute } from './components/common/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AdminSidebar from './components/layout/AdminSidebar';
import NewOrderAlert from './components/admin/NewOrderAlert';

// Pages
import Landing from './pages/Landing';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderTracking from './pages/OrderTracking';
import OrderHistory from './pages/OrderHistory';
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMenu from './pages/admin/AdminMenu';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminReports from './pages/admin/AdminReports';
import NotFound from './pages/NotFound';
import DownloadApp from './pages/DownloadApp';

// Styles
import './styles/index.css';
import './styles/components.css';

/**
 * Admin layout wrapper – includes sidebar and mobile toggle.
 */
const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="admin-layout">
      {/* Mobile Sidebar Toggle */}
      <button
        className="admin-mobile-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle Admin Menu"
      >
        {sidebarOpen ? <FiX /> : <FiMenu />}
      </button>

      {/* Overlay for mobile (closes sidebar when clicked) */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <AdminSidebar isOpen={sidebarOpen} />

      <main className="admin-content" onClick={() => sidebarOpen && setSidebarOpen(false)}>
        <NewOrderAlert />
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <CartProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  fontFamily: 'var(--font-secondary)',
                  borderRadius: 'var(--radius)',
                },
              }}
            />

            <Routes>
              {/* ── Public Routes (with Navbar + Footer) ── */}
              <Route
                path="/"
                element={
                  <>
                    <Navbar />
                    <Landing />
                    <Footer />
                  </>
                }
              />
              <Route
                path="/menu"
                element={
                  <>
                    <Navbar />
                    <Menu />
                    <Footer />
                  </>
                }
              />
              <Route
                path="/cart"
                element={
                  <>
                    <Navbar />
                    <Cart />
                  </>
                }
              />
              <Route
                path="/checkout"
                element={
                  <>
                    <Navbar />
                    <Checkout />
                  </>
                }
              />
              <Route
                path="/order-confirmation/:id"
                element={
                  <>
                    <Navbar />
                    <OrderConfirmation />
                  </>
                }
              />
              <Route
                path="/order-tracking/:id"
                element={
                  <>
                    <Navbar />
                    <OrderTracking />
                  </>
                }
              />
              <Route
                path="/order-history"
                element={
                  <>
                    <Navbar />
                    <ProtectedRoute>
                      <OrderHistory />
                    </ProtectedRoute>
                  </>
                }
              />

              {/* ── Download App Route ── */}
              <Route
                path="/download"
                element={
                  <>
                    <Navbar />
                    <DownloadApp />
                    <Footer />
                  </>
                }
              />

              {/* ── Auth Routes ── */}
              <Route path="/login" element={<><Navbar /><Login /></>} />
              <Route path="/register" element={<><Navbar /><Register /></>} />

              {/* ── Admin Routes (with AdminLayout) ── */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <Navbar />
                    <AdminLayout><AdminDashboard /></AdminLayout>
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/menu"
                element={
                  <AdminRoute>
                    <Navbar />
                    <AdminLayout><AdminMenu /></AdminLayout>
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <AdminRoute>
                    <Navbar />
                    <AdminLayout><AdminOrders /></AdminLayout>
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/customers"
                element={
                  <AdminRoute>
                    <Navbar />
                    <AdminLayout><AdminCustomers /></AdminLayout>
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <AdminRoute>
                    <Navbar />
                    <AdminLayout><AdminReports /></AdminLayout>
                  </AdminRoute>
                }
              />
              {/* ── 404 Catch-all ── */}
              <Route
                path="*"
                element={
                  <>
                    <Navbar />
                    <NotFound />
                  </>
                }
              />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
