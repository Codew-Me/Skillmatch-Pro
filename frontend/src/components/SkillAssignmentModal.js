import React, { useState, useEffect } from 'react';
import { personnelAPI, skillsAPI } from '../services/api';

const SkillAssignmentModal = ({ personnel, onClose }) => {
  const [skills, setSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [proficiencyLevel, setProficiencyLevel] = useState('Beginner');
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

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedSkill) {
      setError('Please select a skill');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await personnelAPI.assignSkill(personnel._id, selectedSkill, proficiencyLevel);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to assign skill');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSkill = async (skillId) => {
    if (window.confirm('Remove this skill from this personnel?')) {
      try {
        await personnelAPI.removeSkill(personnel._id, skillId);
        onClose();
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to remove skill');
      }
    }
  };

  const getProficiencyBadgeClass = (level) => {
    const classes = {
      'Beginner': 'badge-info',
      'Intermediate': 'badge-primary',
      'Advanced': 'badge-success',
      'Expert': 'badge-warning'
    };
    return classes[level] || 'badge-secondary';
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Manage Skills for {personnel.name}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <h3>Current Skills</h3>
          {personnel.skills && personnel.skills.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
              {personnel.skills.map((skillAssignment, idx) => (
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
                  <span>{skillAssignment.skill?.name || 'Unknown'}</span>
                  <span className={`badge ${getProficiencyBadgeClass(skillAssignment.proficiencyLevel)}`}>
                    {skillAssignment.proficiencyLevel}
                  </span>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleRemoveSkill(skillAssignment.skill?._id)}
                    style={{ fontSize: '12px', padding: '2px 8px' }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#999', marginTop: '10px' }}>No skills assigned yet</p>
          )}
        </div>

        <form onSubmit={handleAssign}>
          <h3>Assign New Skill</h3>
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
            <label>Proficiency Level</label>
            <select
              value={proficiencyLevel}
              onChange={(e) => setProficiencyLevel(e.target.value)}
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
              {loading ? 'Assigning...' : 'Assign Skill'}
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

export default SkillAssignmentModal;

