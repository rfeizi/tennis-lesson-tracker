import { useState, useEffect } from 'react';
import { clientsAPI, lessonsAPI, packagesAPI, paymentsAPI } from '../services/api';

function Dashboard() {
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

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [clientsRes, lessonsRes, packagesRes, paymentsRes] = await Promise.all([
        clientsAPI.getAll(),
        lessonsAPI.getAll(),
        packagesAPI.getAll(),
        paymentsAPI.getAll(),
      ]);

      const clients = clientsRes.data;
      const lessons = lessonsRes.data;
      const packages = packagesRes.data;
      const payments = paymentsRes.data;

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
