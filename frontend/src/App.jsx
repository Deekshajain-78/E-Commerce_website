import { Route, Routes } from 'react-router-dom'
import CustomerLayout from './customer/components/CustomerLayout.jsx'
import AdminLayout from './admin/components/AdminLayout.jsx'
import HomePage from './customer/pages/HomePage.jsx'
import ProductsPage from './customer/pages/ProductsPage.jsx'
import ProductDetailPage from './customer/pages/ProductDetailPage.jsx'
import CartPage from './customer/pages/CartPage.jsx'
import CategoryPage from './customer/pages/CategoryPage.jsx'
import SearchPage from './customer/pages/SearchPage.jsx'
import LoginPage from './customer/pages/LoginPage.jsx'
import RegisterPage from './customer/pages/RegisterPage.jsx'
import CheckoutPage from './customer/pages/CheckoutPage.jsx'
import CustomerOrdersPage from './customer/pages/OrdersPage.jsx'
import ProfilePage from './customer/pages/ProfilePage.jsx'
import ReturnsPage from './customer/pages/ReturnsPage.jsx'
import DashboardPage from './admin/pages/DashboardPage.jsx'
import AdminProductsPage from './admin/pages/AdminProductsPage.jsx'
import CategoriesPage from './admin/pages/CategoriesPage.jsx'
import AdminOrdersPage from './admin/pages/OrdersPage.jsx'
import InventoryPage from './admin/pages/InventoryPage.jsx'
import CustomersPage from './admin/pages/CustomersPage.jsx'
import ReportsPage from './admin/pages/ReportsPage.jsx'
import AdminProfilePage from './admin/pages/AdminProfilePage.jsx'
import AddProductPage from './admin/pages/AddProductPage.jsx'
import EditProductPage from './admin/pages/EditProductPage.jsx'
import OrderDetailPage from './customer/pages/OrderDetailPage.jsx'
import NotFoundPage from './components/NotFoundPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><CustomerOrdersPage /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/returns" element={<ReturnsPage />} />
      </Route>
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="products/add" element={<AddProductPage />} />
        <Route path="products/edit/:id" element={<EditProductPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
