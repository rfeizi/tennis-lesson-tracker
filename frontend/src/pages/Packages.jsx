import { useState, useEffect } from 'react';
import { packagesAPI, clientsAPI } from '../services/api';

function Packages() {
  const [packages, setPackages] = useState([]);
  const [clients, setClients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [formData, setFormData] = useState({
    client_id: '',
    package_size: '',
    price: '',
    notes: '',
  });

  useEffect(() => {
    fetchPackages();
    fetchClients();
  }, []);

  const fetchPackages = async () => {
    try {
      const response = await packagesAPI.getAll();
      setPackages(response.data);
    } catch (error) {
      console.error('Error fetching packages:', error);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPackage) {
        await packagesAPI.update(editingPackage.id, {
          ...formData,
          remaining_credits: formData.remaining_credits,
        });
      } else {
        await packagesAPI.create(formData);
      }
      fetchPackages();
      closeModal();
    } catch (error) {
      console.error('Error saving package:', error);
    }
  };

  const handleEdit = (pkg) => {
    setEditingPackage(pkg);
    setFormData({
      client_id: pkg.client_id || '',
      package_size: pkg.package_size || '',
      price: pkg.price || '',
      remaining_credits: pkg.remaining_credits || '',
      notes: pkg.notes || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      try {
        await packagesAPI.delete(id);
        fetchPackages();
      } catch (error) {
        console.error('Error deleting package:', error);
      }
    }
  };

  const openModal = () => {
    setEditingPackage(null);
    setFormData({
      client_id: '',
      package_size: '',
      price: '',
      notes: '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPackage(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Packages</h1>
        <button className="btn-primary" onClick={openModal}>
          + Add Package
        </button>
      </div>

      <div className="card">
        {packages.length === 0 ? (
          <p>No packages found. Create a package for your clients!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Package Size</th>
                <th>Price</th>
                <th>Credits Left</th>
                <th>Purchased Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => (
                <tr key={pkg.id}>
                  <td>{pkg.client_name}</td>
                  <td>{pkg.package_size} lessons</td>
                  <td>${parseFloat(pkg.price).toFixed(2)}</td>
                  <td>
                    <span style={{ 
                      color: pkg.remaining_credits === 0 ? '#d32f2f' : '#4caf50',
                      fontWeight: 'bold' 
                    }}>
                      {pkg.remaining_credits}
                    </span>
                  </td>
                  <td>{formatDate(pkg.purchased_date)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-secondary" onClick={() => handleEdit(pkg)}>
                        Edit
                      </button>
                      <button className="btn-danger" onClick={() => handleDelete(pkg.id)}>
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
              <h2>{editingPackage ? 'Edit Package' : 'Add New Package'}</h2>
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
                  disabled={editingPackage}
                >
                  <option value="">Select Client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="package_size">Package Size (lessons) *</label>
                  <input
                    type="number"
                    id="package_size"
                    name="package_size"
                    value={formData.package_size}
                    onChange={handleInputChange}
                    min="1"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="price">Price ($) *</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>
              {editingPackage && (
                <div className="form-group">
                  <label htmlFor="remaining_credits">Remaining Credits *</label>
                  <input
                    type="number"
                    id="remaining_credits"
                    name="remaining_credits"
                    value={formData.remaining_credits}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="notes">Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="3"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingPackage ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Packages;
