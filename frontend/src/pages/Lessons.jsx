import { useState, useEffect } from 'react';
import { lessonsAPI, clientsAPI, packagesAPI } from '../services/api';

function Lessons() {
  const [lessons, setLessons] = useState([]);
  const [clients, setClients] = useState([]);
  const [packages, setPackages] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [formData, setFormData] = useState({
    client_id: '',
    package_id: '',
    lesson_date: '',
    location: '',
    court: '',
    lesson_type: 'tennis',
    drills: '',
    focus_areas: '',
    next_session_plan: '',
    status: 'scheduled',
  });

  useEffect(() => {
    fetchLessons();
    fetchClients();
    fetchPackages();
  }, []);

  const fetchLessons = async () => {
    try {
      const response = await lessonsAPI.getAll();
      setLessons(response.data);
    } catch (error) {
      console.error('Error fetching lessons:', error);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await clientsAPI.getAll();
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchPackages = async () => {
    try {
      const response = await packagesAPI.getAll();
      setPackages(response.data);
    } catch (error) {
      console.error('Error fetching packages:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingLesson) {
        await lessonsAPI.update(editingLesson.id, formData);
      } else {
        await lessonsAPI.create(formData);
      }
      fetchLessons();
      fetchPackages(); // Refresh to update credits
      closeModal();
    } catch (error) {
      console.error('Error saving lesson:', error);
    }
  };

  const handleEdit = (lesson) => {
    setEditingLesson(lesson);
    setFormData({
      client_id: lesson.client_id || '',
      package_id: lesson.package_id || '',
      lesson_date: lesson.lesson_date ? new Date(lesson.lesson_date).toISOString().slice(0, 16) : '',
      location: lesson.location || '',
      court: lesson.court || '',
      lesson_type: lesson.lesson_type || 'tennis',
      drills: lesson.drills || '',
      focus_areas: lesson.focus_areas || '',
      next_session_plan: lesson.next_session_plan || '',
      status: lesson.status || 'scheduled',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this lesson?')) {
      try {
        await lessonsAPI.delete(id);
        fetchLessons();
        fetchPackages(); // Refresh to update credits
      } catch (error) {
        console.error('Error deleting lesson:', error);
      }
    }
  };

  const openModal = () => {
    setEditingLesson(null);
    setFormData({
      client_id: '',
      package_id: '',
      lesson_date: '',
      location: '',
      court: '',
      lesson_type: 'tennis',
      drills: '',
      focus_areas: '',
      next_session_plan: '',
      status: 'scheduled',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingLesson(null);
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

  const clientPackages = packages.filter(
    (pkg) => pkg.client_id === parseInt(formData.client_id) && pkg.remaining_credits > 0
  );

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Lessons</h1>
        <button className="btn-primary" onClick={openModal}>
          + Schedule Lesson
        </button>
      </div>

      <div className="card">
        {lessons.length === 0 ? (
          <p>No lessons scheduled. Create your first lesson!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Date & Time</th>
                <th>Location</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td>{lesson.client_name}</td>
                  <td>{formatDate(lesson.lesson_date)}</td>
                  <td>{lesson.location} {lesson.court && `- ${lesson.court}`}</td>
                  <td style={{ textTransform: 'capitalize' }}>{lesson.lesson_type}</td>
                  <td style={{ textTransform: 'capitalize' }}>{lesson.status}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-secondary" onClick={() => handleEdit(lesson)}>
                        Edit
                      </button>
                      <button className="btn-danger" onClick={() => handleDelete(lesson.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingLesson ? 'Edit Lesson' : 'Schedule New Lesson'}</h2>
              <button className="close-btn" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="client_id">Client *</label>
                <select
                  id="client_id"
                  name="client_id"
                  value={formData.client_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="package_id">Package (Optional)</label>
                <select
                  id="package_id"
                  name="package_id"
                  value={formData.package_id}
                  onChange={handleInputChange}
                >
                  <option value="">No Package</option>
                  {clientPackages.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.package_size}-pack (${pkg.price}) - {pkg.remaining_credits} credits left
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="lesson_date">Date & Time *</label>
                  <input
                    type="datetime-local"
                    id="lesson_date"
                    name="lesson_date"
                    value={formData.lesson_date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lesson_type">Type *</label>
                  <select
                    id="lesson_type"
                    name="lesson_type"
                    value={formData.lesson_type}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="tennis">Tennis</option>
                    <option value="pickleball">Pickleball</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="location">Location</label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="court">Court</label>
                  <input
                    type="text"
                    id="court"
                    name="court"
                    value={formData.court}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="status">Status *</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  required
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="drills">Drills</label>
                <textarea
                  id="drills"
                  name="drills"
                  value={formData.drills}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="e.g., Forehand cross-court, serve practice"
                />
              </div>
              <div className="form-group">
                <label htmlFor="focus_areas">Focus Areas</label>
                <textarea
                  id="focus_areas"
                  name="focus_areas"
                  value={formData.focus_areas}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="e.g., Footwork, backhand technique"
                />
              </div>
              <div className="form-group">
                <label htmlFor="next_session_plan">Next Session Plan</label>
                <textarea
                  id="next_session_plan"
                  name="next_session_plan"
                  value={formData.next_session_plan}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Plans for the next lesson"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingLesson ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Lessons;
