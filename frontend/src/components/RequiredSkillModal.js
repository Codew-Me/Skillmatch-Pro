import React, { useState, useEffect } from 'react';
import { projectsAPI, skillsAPI } from '../services/api';

const RequiredSkillModal = ({ project, onClose }) => {
  const [skills, setSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [minProficiencyLevel, setMinProficiencyLevel] = useState('Beginner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const response = await skillsAPI.getAll();
      setSkills(response.data);
    } catch (err) {
      setError('Failed to fetch skills');
      console.error(err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedSkill) {
      setError('Please select a skill');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await projectsAPI.addRequiredSkill(project._id, selectedSkill, minProficiencyLevel);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add required skill');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSkill = async (skillId) => {
    if (window.confirm('Remove this required skill from the project?')) {
      try {
        await projectsAPI.removeRequiredSkill(project._id, skillId);
        onClose();
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to remove required skill');
      }
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Required Skills for {project.name}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <h3>Current Required Skills</h3>
          {project.requiredSkills && project.requiredSkills.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
              {project.requiredSkills.map((reqSkill, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    background: '#f8f9fa',
                    borderRadius: '5px',
                  }}
                >
                  <span><strong>{reqSkill.skill?.name || 'Unknown'}</strong></span>
                  <span className="badge badge-primary">
                    Min: {reqSkill.minProficiencyLevel}
                  </span>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleRemoveSkill(reqSkill.skill?._id)}
                    style={{ fontSize: '12px', padding: '2px 8px' }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#999', marginTop: '10px' }}>No required skills defined yet</p>
          )}
        </div>

        <form onSubmit={handleAdd}>
          <h3>Add Required Skill</h3>
          <div className="form-group">
            <label>Skill</label>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              required
            >
              <option value="">Select a skill</option>
              {skills.map((skill) => (
                <option key={skill._id} value={skill._id}>
                  {skill.name} ({skill.category})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Minimum Proficiency Level</label>
            <select
              value={minProficiencyLevel}
              onChange={(e) => setMinProficiencyLevel(e.target.value)}
              required
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          {error && <div className="error">{error}</div>}

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Required Skill'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequiredSkillModal;

