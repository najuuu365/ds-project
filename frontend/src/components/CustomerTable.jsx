import React, { useState } from 'react';
import { predictChurn } from '../services/api';
import { 
  FaPlus, FaSearch, FaEye, FaTrash, FaUser, FaPhone, FaGlobe,
  FaCreditCard, FaCalendarAlt, FaMoneyBillWave, FaSpinner, FaTimes
} from 'react-icons/fa';

function CustomerTable({ customers, setCustomers, allCustomers }) {
  const [form, setForm] = useState({
    customerID: '', gender: 'Male', SeniorCitizen: 0, Partner: 'No',
    Dependents: 'No', tenure: '', PhoneService: 'Yes', MultipleLines: 'No',
    InternetService: 'DSL', OnlineSecurity: 'No', OnlineBackup: 'No',
    DeviceProtection: 'No', TechSupport: 'No', StreamingTV: 'No',
    StreamingMovies: 'No', Contract: 'Month-to-month', PaperlessBilling: 'Yes',
    PaymentMethod: 'Electronic check', MonthlyCharges: '', TotalCharges: '',
    // Additional fields for complete prediction
    id: ''
  });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Convert numeric fields to numbers
      const formData = {
        ...form,
        SeniorCitizen: Number(form.SeniorCitizen),
        tenure: Number(form.tenure),
        MonthlyCharges: Number(form.MonthlyCharges),
        TotalCharges: Number(form.TotalCharges)
      };
      
      console.log('Sending prediction request with data:', formData);
      const result = await predictChurn(formData);
      console.log('Prediction result:', result);
      setCustomers([...allCustomers, { ...formData, ...result, id: Date.now() }]);
      setForm({
        ...form, 
        customerID: '', 
        tenure: '', 
        MonthlyCharges: '', 
        TotalCharges: ''
      });
    } catch (error) {
      console.error('Prediction error:', error);
      alert('Prediction failed. Check console for details. Make sure ML API is running on port 5000.');
    }
    setLoading(false);
  };

  const deleteCustomer = (id) => {
    setCustomers(allCustomers.filter(c => c.id !== id));
  };

  const viewDetails = (customer) => {
    setSelectedCustomer(customer);
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const newForm = { ...form, [name]: value };
    
    // Auto-calculate TotalCharges when MonthlyCharges or tenure changes
    if (name === 'MonthlyCharges' || name === 'tenure') {
      const monthly = name === 'MonthlyCharges' ? Number(value) : Number(form.MonthlyCharges);
      const tenureVal = name === 'tenure' ? Number(value) : Number(form.tenure);
      if (monthly && tenureVal) {
        newForm.TotalCharges = monthly * tenureVal;
      }
    }
    
    setForm(newForm);
  };

  return (
    <div className="customer-section">
      <h2><FaPlus /> Add New Customer</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label>
            <FaUser /> Customer ID
            <input 
              name="customerID"
              value={form.customerID} 
              onChange={handleInputChange} 
              required 
            />
          </label>
          <label>
            Gender
            <select name="gender" value={form.gender} onChange={handleInputChange}>
              <option>Male</option>
              <option>Female</option>
            </select>
          </label>
          <label>
            Senior Citizen
            <select name="SeniorCitizen" value={form.SeniorCitizen} onChange={handleInputChange}>
              <option value="0">No</option>
              <option value="1">Yes</option>
            </select>
          </label>
          <label>
            Partner
            <select name="Partner" value={form.Partner} onChange={handleInputChange}>
              <option>No</option>
              <option>Yes</option>
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>
            <FaCalendarAlt /> Tenure (months)
            <input 
              type="number" 
              name="tenure"
              value={form.tenure}
              onChange={handleInputChange} 
              required 
            />
          </label>
          <label>
            <FaMoneyBillWave /> Monthly Charges ($)
            <input 
              type="number" 
              step="0.01" 
              name="MonthlyCharges"
              value={form.MonthlyCharges}
              onChange={handleInputChange} 
              required 
            />
          </label>
          <label>
            Total Charges ($)
            <input 
              type="number" 
              step="0.01" 
              name="TotalCharges"
              value={form.TotalCharges}
              readOnly
              title="Auto-calculated from Monthly Charges × Tenure"
              style={{ backgroundColor: '#f0f0f0' }}
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            Contract Type
            <select name="Contract" value={form.Contract} onChange={handleInputChange}>
              <option>Month-to-month</option>
              <option>One year</option>
              <option>Two year</option>
            </select>
          </label>
          <label>
            <FaGlobe /> Internet Service
            <select name="InternetService" value={form.InternetService} onChange={handleInputChange}>
              <option>DSL</option>
              <option>Fiber optic</option>
              <option>No</option>
            </select>
          </label>
          <label>
            <FaCreditCard /> Payment Method
            <select name="PaymentMethod" value={form.PaymentMethod} onChange={handleInputChange}>
              <option>Electronic check</option>
              <option>Mailed check</option>
              <option>Bank transfer</option>
              <option>Credit card</option>
            </select>
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? (
              <>
                <FaSpinner className="spinner" /> Processing...
              </>
            ) : (
              <>
                <FaSearch /> Predict Churn Risk
              </>
            )}
          </button>
        </div>
      </form>

      {customers.length === 0 ? (
        <div className="empty-state">
          <FaUser className="empty-state-icon" />
          <p>No customers yet. Add your first customer above!</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Gender</th>
                <th>Tenure</th>
                <th>Monthly Charges</th>
                <th>Contract</th>
                <th>Risk Level</th>
                <th>Probability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.customerID}</strong></td>
                  <td>{c.gender}</td>
                  <td>{c.tenure} mo</td>
                  <td>${c.MonthlyCharges}</td>
                  <td>{c.Contract}</td>
                  <td>
                    <span className={`risk-badge risk-${c.risk?.toLowerCase()}`}>
                      {c.risk}
                    </span>
                  </td>
                  <td>
                    <div className="probability-bar">
                      <div 
                        className="probability-fill" 
                        style={{width: `${(c.probability * 100).toFixed(1)}%`}}
                      ></div>
                      <span>{(c.probability * 100).toFixed(1)}%</span>
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn-icon btn-view" 
                        onClick={() => viewDetails(c)}
                        title="View Details"
                      >
                        <FaEye />
                      </button>
                      <button 
                        className="btn-icon btn-delete" 
                        onClick={() => deleteCustomer(c.id)}
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && selectedCustomer && (
        <div className="modal" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><FaUser /> Customer Details</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-section">
                <h3>Personal Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Customer ID</span>
                    <span className="detail-value">{selectedCustomer.customerID}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Gender</span>
                    <span className="detail-value">{selectedCustomer.gender}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Senior Citizen</span>
                    <span className="detail-value">{selectedCustomer.SeniorCitizen ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Partner</span>
                    <span className="detail-value">{selectedCustomer.Partner}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Dependents</span>
                    <span className="detail-value">{selectedCustomer.Dependents}</span>
                  </div>
                </div>
              </div>
              
              <div className="detail-section">
                <h3>Service Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Tenure</span>
                    <span className="detail-value">{selectedCustomer.tenure} months</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label"><FaPhone /> Phone Service</span>
                    <span className="detail-value">{selectedCustomer.PhoneService}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label"><FaGlobe /> Internet Service</span>
                    <span className="detail-value">{selectedCustomer.InternetService}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Contract</span>
                    <span className="detail-value">{selectedCustomer.Contract}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label"><FaCreditCard /> Payment Method</span>
                    <span className="detail-value">{selectedCustomer.PaymentMethod}</span>
                  </div>
                </div>
              </div>
              
              <div className="detail-section">
                <h3>Billing Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label"><FaMoneyBillWave /> Monthly Charges</span>
                    <span className="detail-value">${selectedCustomer.MonthlyCharges}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Total Charges</span>
                    <span className="detail-value">${selectedCustomer.TotalCharges}</span>
                  </div>
                </div>
              </div>
              
              <div className="detail-section risk-section">
                <h3>Churn Prediction</h3>
                <div className="risk-result">
                  <div className="risk-level">
                    <span className="risk-label">Risk Level</span>
                    <span className={`risk-badge-large risk-${selectedCustomer.risk?.toLowerCase()}`}>
                      {selectedCustomer.risk}
                    </span>
                  </div>
                  <div className="probability-meter">
                    <span className="prob-label">Churn Probability</span>
                    <div className="meter-container">
                      <div 
                        className="meter-fill" 
                        style={{width: `${(selectedCustomer.probability * 100).toFixed(1)}%`}}
                      ></div>
                    </div>
                    <span className="prob-value">{(selectedCustomer.probability * 100).toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerTable;

