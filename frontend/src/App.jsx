
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Menu from './pages/Menu';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import OrderSuccess from './pages/OrderSuccess';

import ProtectedRoute from './pages/ProtectedRoute';
import AdminRoute from './pages/AdminRoute';
import AdminDashboard from './pages/AdminDashboard';

import './App.css';

// Automatically show the correct page based on logged-in user
function RootPage() {
  let user = {};

  try {
    user = JSON.parse(
      sessionStorage.getItem('urbanbiteUser') || '{}'
    );
  } catch {
    user = {};
  }

  const token = sessionStorage.getItem('urbanbiteToken');

  const role = String(user?.role || '')
    .replace(/^ROLE_/i, '')
    .toUpperCase();

  // Logged-in Admin sees Dashboard directly at "/"
  if (token && role === 'ADMIN') {
    return (
      <AdminRoute>
        <AdminDashboard />
      </AdminRoute>
    );
  }

  // Customers and guests see Home
  return <Home />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<RootPage />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/menu" element={<Menu />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/order-success"
          element={
            <ProtectedRoute>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />

        {/* Keep the old Admin URL working too */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
