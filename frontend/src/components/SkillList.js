import React, { useState, useEffect } from 'react';
import { skillsAPI } from '../services/api';
import SkillForm from './SkillForm';

const SkillList = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const response = await skillsAPI.getAll();
      setSkills(response.data);
      setError(null);
      console.log('Fetched skills:', response.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to fetch skills';
      setError(`Failed to fetch skills: ${errorMsg}`);
      console.error('Error fetching skills:', err);
      console.error('Error details:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingSkill(null);
    setShowForm(true);
  };

  const handleEdit = (skill) => {
    setEditingSkill(skill);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this skill?')) {
      try {
        await skillsAPI.delete(id);
        fetchSkills();
      } catch (err) {
        setError('Failed to delete skill');
        console.error(err);
      }
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingSkill(null);
    fetchSkills();
  };

  const getCategoryBadgeClass = (category) => {
    const classes = {
      'Programming Language': 'badge-primary',
      'Framework': 'badge-success',
      'Tool': 'badge-info',
      'Soft Skill': 'badge-warning',
      'Database': 'badge-danger',
      'Cloud Platform': 'badge-primary'
    };
    return classes[category] || 'badge-secondary';
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading skills data...</p>
        </div>
      </div>
    );
  }

  const skillsByCategory = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {});

  return (
    <div>
      <div className="page-header">
        <h2>Skill Catalog</h2>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Add Skill
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Skills</h3>
          <div className="stat-value">{skills.length}</div>
        </div>
        {Object.keys(skillsByCategory).map((category) => (
          <div key={category} className="stat-card">
            <h3>{category}</h3>
            <div className="stat-value">{skillsByCategory[category].length}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Skill Name</th>
              <th>Category</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {skills.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>
                  No skills found. Create your first skill!
                </td>
              </tr>
            ) : (
              skills.map((skill) => (
                <tr key={skill._id}>
                  <td><strong>{skill.name}</strong></td>
                  <td>
                    <span className={`badge ${getCategoryBadgeClass(skill.category)}`}>
                      {skill.category}
                    </span>
                  </td>
                  <td>{skill.description || <span style={{ color: '#999' }}>No description</span>}</td>
                  <td>
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleEdit(skill)}
                      style={{ fontSize: '12px', padding: '5px 10px' }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(skill._id)}
                      style={{ fontSize: '12px', padding: '5px 10px' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <SkillForm
          skill={editingSkill}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default SkillList;

