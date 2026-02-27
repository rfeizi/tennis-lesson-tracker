import { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';

function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resetUserId, setResetUserId] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      setUsers(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching users:', error);
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      await usersAPI.resetPassword(resetUserId, { newPassword });
      setSuccess('Password reset successfully!');
      setResetUserId(null);
      setNewPassword('');
      setConfirmPassword('');
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.error || 'Error resetting password');
    }
  };

  const cancelReset = () => {
    setResetUserId(null);
    setNewPassword('');
    setConfirmPassword('');
    setError('');
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
      </div>

      {success && (
        <div style={{
          padding: '1rem',
          marginBottom: '1rem',
          backgroundColor: '#d4edda',
          color: '#155724',
          border: '1px solid #c3e6cb',
          borderRadius: '4px',
        }}>
          {success}
        </div>
      )}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td style={{ textTransform: 'capitalize' }}>{user.role}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  {resetUserId === user.id ? (
                    <div>
                      <form onSubmit={handleResetPassword} style={{ display: 'inline' }}>
                        <input
                          type="password"
                          placeholder="New password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          style={{
                            padding: '0.5rem',
                            marginRight: '0.5rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                          }}
                          required
                        />
                        <input
                          type="password"
                          placeholder="Confirm password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          style={{
                            padding: '0.5rem',
                            marginRight: '0.5rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                          }}
                          required
                        />
                        <button type="submit" className="btn btn-primary" style={{ marginRight: '0.5rem' }}>
                          Save
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={cancelReset}>
                          Cancel
                        </button>
                      </form>
                      {error && (
                        <div style={{ color: '#dc3545', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                          {error}
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      className="btn btn-secondary"
                      onClick={() => setResetUserId(user.id)}
                    >
                      Reset Password
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UsersManagement;
