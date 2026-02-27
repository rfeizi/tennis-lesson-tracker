import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { clientsAPI, lessonsAPI, packagesAPI, paymentsAPI, usersAPI } from '../services/api';

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalClients: 0,
    upcomingLessons: 0,
    activePackages: 0,
    unpaidPayments: 0,
    weeklyRevenue: 0,
    monthlyRevenue: 0,
  });
  const [upcomingLessons, setUpcomingLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coaches, setCoaches] = useState([]);
  const [selectedCoach, setSelectedCoach] = useState('all');

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchCoaches();
    }
    fetchDashboardData();
  }, [user]);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchDashboardData();
    }
  }, [selectedCoach]);

  const fetchCoaches = async () => {
    try {
      const response = await usersAPI.getCoaches();
      setCoaches(response.data);
    } catch (error) {
      console.error('Error fetching coaches:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [clientsRes, lessonsRes, packagesRes, paymentsRes] = await Promise.all([
        clientsAPI.getAll(),
        lessonsAPI.getAll(),
        packagesAPI.getAll(),
        paymentsAPI.getAll(),
      ]);

      let clients = clientsRes.data;
      let lessons = lessonsRes.data;
      let packages = packagesRes.data;
      let payments = paymentsRes.data;

      // Filter by selected coach if admin
      if (user?.role === 'admin' && selectedCoach !== 'all') {
        const coachId = parseInt(selectedCoach);
        clients = clients.filter(c => c.user_id === coachId);
        const clientIds = clients.map(c => c.id);
        lessons = lessons.filter(l => clientIds.includes(l.client_id));
        packages = packages.filter(p => clientIds.includes(p.client_id));
        // Payments are linked via packages, so filter by package IDs
        const packageIds = packages.map(p => p.id);
        payments = payments.filter(pay => packageIds.includes(pay.package_id));
      }

      // Calculate stats
      const now = new Date();
      const upcoming = lessons.filter(lesson => {
        const lessonDate = new Date(lesson.lesson_date);
        return lessonDate > now && lesson.status === 'scheduled';
      }).sort((a, b) => new Date(a.lesson_date) - new Date(b.lesson_date));

      const activePackages = packages.filter(pkg => pkg.remaining_credits > 0);
      const unpaidPayments = payments.filter(payment => payment.status === 'unpaid');

      // Calculate revenue
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const weeklyRevenue = payments
        .filter(payment => {
          const paymentDate = new Date(payment.payment_date);
          return payment.status === 'paid' && paymentDate >= oneWeekAgo;
        })
        .reduce((sum, payment) => sum + parseFloat(payment.amount), 0);

      const monthlyRevenue = payments
        .filter(payment => {
          const paymentDate = new Date(payment.payment_date);
          return payment.status === 'paid' && paymentDate >= firstDayOfMonth;
        })
        .reduce((sum, payment) => sum + parseFloat(payment.amount), 0);

      setStats({
        totalClients: clients.length,
        upcomingLessons: upcoming.length,
        activePackages: activePackages.length,
        unpaidPayments: unpaidPayments.length,
        weeklyRevenue: weeklyRevenue,
        monthlyRevenue: monthlyRevenue,
      });

      setUpcomingLessons(upcoming.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        {user?.role === 'admin' && (
          <div style={{ marginTop: '1rem' }}>
            <label htmlFor="coach-select" style={{ marginRight: '0.5rem', fontWeight: '500' }}>
              View Coach:
            </label>
            <select
              id="coach-select"
              value={selectedCoach}
              onChange={(e) => setSelectedCoach(e.target.value)}
              style={{
                padding: '0.5rem',
                fontSize: '1rem',
                borderRadius: '4px',
                border: '1px solid #ddd',
                backgroundColor: 'white',
                cursor: 'pointer',
              }}
            >
              <option value="all">All Coaches</option>
              {coaches.map((coach) => (
                <option key={coach.id} value={coach.id}>
                  {coach.name} ({coach.email})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Clients</h3>
          <div className="stat-value">{stats.totalClients}</div>
        </div>
        <div className="stat-card">
          <h3>Upcoming Lessons</h3>
          <div className="stat-value">{stats.upcomingLessons}</div>
        </div>
        <div className="stat-card">
          <h3>Active Packages</h3>
          <div className="stat-value">{stats.activePackages}</div>
        </div>
        <div className="stat-card">
          <h3>Unpaid Payments</h3>
          <div className="stat-value">{stats.unpaidPayments}</div>
        </div>
        <div className="stat-card">
          <h3>Weekly Revenue (Last 7 Days)</h3>
          <div className="stat-value">${stats.weeklyRevenue.toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <h3>Monthly Revenue (This Month)</h3>
          <div className="stat-value">${stats.monthlyRevenue.toFixed(2)}</div>
        </div>
      </div>

      <div className="card">
        <h2>Upcoming Lessons</h2>
        {upcomingLessons.length === 0 ? (
          <p>No upcoming lessons scheduled.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Date & Time</th>
                <th>Location</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {upcomingLessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td>{lesson.client_name}</td>
                  <td>{formatDate(lesson.lesson_date)}</td>
                  <td>{lesson.location} {lesson.court && `- ${lesson.court}`}</td>
                  <td style={{ textTransform: 'capitalize' }}>{lesson.lesson_type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
