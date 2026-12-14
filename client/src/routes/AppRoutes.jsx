import { Routes, Route } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';
import LibrarianLayout from '../layouts/LibrarianLayout';
import ProtectedRoute from '../components/ProtectedRoute';

// Public
import HomePage from '../pages/public/HomePage';
import BooksCatalogPage from '../pages/public/BooksCatalogPage';
import BookDetailsPage from '../pages/public/BookDetailsPage';
import CategoriesPage from '../pages/public/CategoriesPage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import PrivacyPolicyPage from '../pages/public/PrivacyPolicyPage';
import TermsPage from '../pages/public/TermsPage';
import NotFoundPage from '../pages/public/NotFoundPage';

// Auth
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';

// Customer
import CartPage from '../pages/customer/CartPage';
import WishlistPage from '../pages/customer/WishlistPage';
import CheckoutPage from '../pages/customer/CheckoutPage';
import ProfilePage from '../pages/customer/ProfilePage';
import OrdersPage from '../pages/customer/OrdersPage';
import OrderTrackingPage from '../pages/customer/OrderTrackingPage';
import MyBorrowedBooksPage from '../pages/customer/MyBorrowedBooksPage';
import BorrowingHistoryPage from '../pages/customer/BorrowingHistoryPage';
import MyReservationsPage from '../pages/customer/MyReservationsPage';
import FineHistoryPage from '../pages/customer/FineHistoryPage';

// Admin
import AdminOverviewPage from '../pages/admin/AdminOverviewPage';
import AdminBooksPage from '../pages/admin/AdminBooksPage';
import AdminTaxonomyPage from '../pages/admin/AdminTaxonomyPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminOrdersPage from '../pages/admin/AdminOrdersPage';
import AdminPaymentsPage from '../pages/admin/AdminPaymentsPage';
import AdminInventoryPage from '../pages/admin/AdminInventoryPage';
import AdminCouponsPage from '../pages/admin/AdminCouponsPage';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage';
import AdminBannersPage from '../pages/admin/AdminBannersPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import AdminLogsPage from '../pages/admin/AdminLogsPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';

// Librarian & Shared Library Panels
import LibrarianOverviewPage from '../pages/librarian/LibrarianOverviewPage';
import LibrarianBooksPage from '../pages/librarian/LibrarianBooksPage';
import LibrarianMembersPage from '../pages/librarian/LibrarianMembersPage';
import LibraryCirculationPanel from '../pages/librarian/LibraryCirculationPanel';
import ReservationsPanel from '../pages/librarian/ReservationsPanel';
import FinesPanel from '../pages/librarian/FinesPanel';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Customer & Public Storefront */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/books" element={<BooksCatalogPage />} />
        <Route path="/books/:id" element={<BookDetailsPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ForgotPasswordPage />} />

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <WishlistPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id/tracking"
          element={
            <ProtectedRoute>
              <OrderTrackingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-borrowed"
          element={
            <ProtectedRoute>
              <MyBorrowedBooksPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/borrowing-history"
          element={
            <ProtectedRoute>
              <BorrowingHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-reservations"
          element={
            <ProtectedRoute>
              <MyReservationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fines"
          element={
            <ProtectedRoute>
              <FineHistoryPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin Dashboard (Strictly Admin) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="books" element={<AdminBooksPage />} />
        <Route path="categories" element={<AdminTaxonomyPage mode="categories" />} />
        <Route path="authors" element={<AdminTaxonomyPage mode="authors" />} />
        <Route path="publishers" element={<AdminTaxonomyPage mode="publishers" />} />
        <Route path="customers" element={<AdminUsersPage roleFilter="customer" />} />
        <Route path="librarians" element={<AdminUsersPage roleFilter="librarian" allowCreate />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="inventory" element={<AdminInventoryPage />} />
        <Route path="library" element={<LibraryCirculationPanel defaultTab="requests" />} />
        <Route path="reservations" element={<ReservationsPanel />} />
        <Route path="fines" element={<FinesPanel allowWaive />} />
        <Route path="coupons" element={<AdminCouponsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="banners" element={<AdminBannersPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="logs" element={<AdminLogsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Librarian Panel (Librarian & Admin) */}
      <Route
        path="/librarian"
        element={
          <ProtectedRoute roles={['librarian', 'admin']}>
            <LibrarianLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<LibrarianOverviewPage />} />
        <Route path="books" element={<LibrarianBooksPage />} />
        <Route path="issue" element={<LibraryCirculationPanel defaultTab="requests" />} />
        <Route path="returns" element={<LibraryCirculationPanel defaultTab="active" />} />
        <Route path="reservations" element={<ReservationsPanel />} />
        <Route path="members" element={<LibrarianMembersPage />} />
        <Route path="fines" element={<FinesPanel allowWaive={false} />} />
      </Route>
    </Routes>
  );
}
