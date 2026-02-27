import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Lessons from './pages/Lessons';
import Packages from './pages/Packages';
import Payments from './pages/Payments';
import './App.css';

function App() {
  return (
    <Router>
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
            </ul>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/lessons" element={<Lessons />} />
            <Route path="/packages" element={<Packages />} />
            <Route path="/payments" element={<Payments />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
