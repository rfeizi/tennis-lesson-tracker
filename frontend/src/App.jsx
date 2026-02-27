import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Lessons from './pages/Lessons';
import Packages from './pages/Packages';
import Payments from './pages/Payments';
import UsersManagement from './pages/UsersManagement';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

// Protected Route wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="container">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

// Main Layout with Navigation
function MainLayout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-container">
          <h1 className="nav-logo">🎾 Tennis Lesson Tracker</h1>
          <ul className="nav-menu">
            <li className="nav-item">
              <Link to="/" className="nav-link">Dashboard</Link>
            </li>
            <li className="nav-item">
              <Link to="/clients" className="nav-link">Clients</Link>
            </li>
            <li className="nav-item">
              <Link to="/lessons" className="nav-link">Lessons</Link>
            </li>
            <li className="nav-item">
              <Link to="/packages" className="nav-link">Packages</Link>
            </li>
            <li className="nav-item">
              <Link to="/payments" className="nav-link">Payments</Link>
            </li>
            {user?.role === 'admin' && (
              <li className="nav-item">
                <Link to="/users" className="nav-link">Users</Link>
              </li>
            )}
            <li className="nav-item">
              <span className="nav-user">👤 {user?.name}</span>
            </li>
            <li className="nav-item">
              <button onClick={logout} className="btn-logout">Logout</button>
            </li>
          </ul>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout><Dashboard /></MainLayout>
        </ProtectedRoute>
      } />
      <Route path="/clients" element={
        <ProtectedRoute>
          <MainLayout><Clients /></MainLayout>
        </ProtectedRoute>
      } />
      <Route path="/lessons" element={
        <ProtectedRoute>
          <MainLayout><Lessons /></MainLayout>
        </ProtectedRoute>
      } />
      <Route path="/packages" element={
        <ProtectedRoute>
          <MainLayout><Packages /></MainLayout>
        </ProtectedRoute>
      } />
      <Route path="/users" element={
        <ProtectedRoute>
          <MainLayout><UsersManagement /></MainLayout>
        </ProtectedRoute>
      } />
      <Route path="/payments" element={
        <ProtectedRoute>
          <MainLayout><Payments /></MainLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
