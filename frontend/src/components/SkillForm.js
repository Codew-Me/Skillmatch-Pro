import React, { useState, useEffect } from 'react';
import { skillsAPI } from '../services/api';

const SkillForm = ({ skill, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Programming Language',
    description: '',
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (skill) {
      setFormData({
        name: skill.name || '',
        category: skill.category || 'Programming Language',
        description: skill.description || '',
      });
    }
  }, [skill]);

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
      if (skill) {
        await skillsAPI.update(skill._id, formData);
      } else {
        await skillsAPI.create(formData);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save skill');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{skill ? 'Edit Skill' : 'Add New Skill'}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Skill Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., React, Python, AWS"
              required
            />
          </div>

          <div className="form-group">
            <label>Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="Programming Language">Programming Language</option>
              <option value="Framework">Framework</option>
              <option value="Tool">Tool</option>
              <option value="Soft Skill">Soft Skill</option>
              <option value="Database">Database</option>
              <option value="Cloud Platform">Cloud Platform</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Optional description of the skill"
            />
          </div>

          {error && <div className="error">{error}</div>}

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : skill ? 'Update' : 'Create'}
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

export default SkillForm;

