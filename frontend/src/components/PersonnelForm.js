import React, { useState, useEffect } from 'react';
import { personnelAPI } from '../services/api';

const PersonnelForm = ({ personnel, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    experienceLevel: 'Junior',
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (personnel) {
      setFormData({
        name: personnel.name || '',
        email: personnel.email || '',
        role: personnel.role || '',
        experienceLevel: personnel.experienceLevel || 'Junior',
      });
    }
  }, [personnel]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (personnel) {
        await personnelAPI.update(personnel._id, formData);
      } else {
        await personnelAPI.create(formData);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save personnel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{personnel ? 'Edit Personnel' : 'Add New Personnel'}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Role/Title *</label>
            <input
              type="text"
              name="role"
              value={formData.role}
              onChange={handleChange}
              placeholder="e.g., Frontend Developer"
              required
            />
          </div>

          <div className="form-group">
            <label>Experience Level *</label>
            <select
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
              required
            >
              <option value="Junior">Junior</option>
              <option value="Mid-Level">Mid-Level</option>
              <option value="Senior">Senior</option>
            </select>
          </div>

          {error && <div className="error">{error}</div>}

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : personnel ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PersonnelForm;

