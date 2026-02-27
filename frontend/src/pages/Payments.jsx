import { useState, useEffect } from 'react';
import { paymentsAPI, packagesAPI } from '../services/api';

function Payments() {
  const [payments, setPayments] = useState([]);
  const [packages, setPackages] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [formData, setFormData] = useState({
    package_id: '',
    amount: '',
    payment_method: '',
    status: 'unpaid',
    receipt_note: '',
  });

  useEffect(() => {
    fetchPayments();
    fetchPackages();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await paymentsAPI.getAll();
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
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
      if (editingPayment) {
        await paymentsAPI.update(editingPayment.id, formData);
      } else {
        await paymentsAPI.create(formData);
      }
      fetchPayments();
      closeModal();
    } catch (error) {
      console.error('Error saving payment:', error);
    }
  };

  const handleEdit = (payment) => {
    setEditingPayment(payment);
    setFormData({
      package_id: payment.package_id || '',
      amount: payment.amount || '',
      payment_method: payment.payment_method || '',
      status: payment.status || 'unpaid',
      receipt_note: payment.receipt_note || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      try {
        await paymentsAPI.delete(id);
        fetchPayments();
      } catch (error) {
        console.error('Error deleting payment:', error);
      }
    }
  };

  const openModal = () => {
    setEditingPayment(null);
    setFormData({
      package_id: '',
      amount: '',
      payment_method: '',
      status: 'unpaid',
      receipt_note: '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPayment(null);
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
        <h1 className="page-title">Payments</h1>
        <button className="btn-primary" onClick={openModal}>
          + Add Payment
        </button>
      </div>

      <div className="card">
        {payments.length === 0 ? (
          <p>No payments recorded. Add a payment record!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.client_name}</td>
                  <td>${parseFloat(payment.amount).toFixed(2)}</td>
                  <td style={{ textTransform: 'capitalize' }}>{payment.payment_method}</td>
                  <td>
                    <span style={{
                      color: payment.status === 'paid' ? '#4caf50' : '#ff9800',
                      fontWeight: 'bold',
                      textTransform: 'capitalize'
                    }}>
                      {payment.status}
                    </span>
                  </td>
                  <td>{formatDate(payment.payment_date)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-secondary" onClick={() => handleEdit(payment)}>
                        Edit
                      </button>
                      <button className="btn-danger" onClick={() => handleDelete(payment.id)}>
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
              <h2>{editingPayment ? 'Edit Payment' : 'Add New Payment'}</h2>
              <button className="close-btn" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="package_id">Package *</label>
                <select
                  id="package_id"
                  name="package_id"
                  value={formData.package_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Package</option>
                  {packages.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.client_name} - {pkg.package_size}-pack (${pkg.price})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="amount">Amount ($) *</label>
                  <input
                    type="number"
                    id="amount"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="payment_method">Payment Method *</label>
                  <select
                    id="payment_method"
                    name="payment_method"
                    value={formData.payment_method}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Method</option>
                    <option value="cash">Cash</option>
                    <option value="check">Check</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="debit_card">Debit Card</option>
                    <option value="venmo">Venmo</option>
                    <option value="paypal">PayPal</option>
                    <option value="zelle">Zelle</option>
                    <option value="other">Other</option>
                  </select>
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
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="receipt_note">Receipt Note</label>
                <textarea
                  id="receipt_note"
                  name="receipt_note"
                  value={formData.receipt_note}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Additional notes or receipt information"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingPayment ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;
