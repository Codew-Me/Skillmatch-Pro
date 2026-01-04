import React, { useState, useEffect } from 'react';
import { personnelAPI, skillsAPI } from '../services/api';
import PersonnelForm from './PersonnelForm';
import SkillAssignmentModal from './SkillAssignmentModal';

const PersonnelList = () => {
  const [personnel, setPersonnel] = useState([]);
  const [filteredPersonnel, setFilteredPersonnel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPersonnel, setEditingPersonnel] = useState(null);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [selectedPersonnel, setSelectedPersonnel] = useState(null);
  const [error, setError] = useState(null);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterExperience, setFilterExperience] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [filterProficiency, setFilterProficiency] = useState('');
  const [availableSkills, setAvailableSkills] = useState([]);

  useEffect(() => {
    fetchPersonnel();
    fetchSkills();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [personnel, searchTerm, filterExperience, filterSkill, filterProficiency]);

  const fetchPersonnel = async () => {
    try {
      setLoading(true);
      const response = await personnelAPI.getAll();
      setPersonnel(response.data);
      setError(null);
      console.log('Fetched personnel:', response.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to fetch personnel';
      setError(`Failed to fetch personnel: ${errorMsg}`);
      console.error('Error fetching personnel:', err);
      console.error('Error details:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchSkills = async () => {
    try {
      const response = await skillsAPI.getAll();
      setAvailableSkills(response.data);
    } catch (err) {
      console.error('Error fetching skills:', err);
    }
  };

  const applyFilters = () => {
    let filtered = [...personnel];

    // Search by name, email, or role
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(person =>
        person.name.toLowerCase().includes(term) ||
        person.email.toLowerCase().includes(term) ||
        person.role.toLowerCase().includes(term)
      );
    }

    // Filter by experience level
    if (filterExperience) {
      filtered = filtered.filter(person => person.experienceLevel === filterExperience);
    }

    // Filter by skill
    if (filterSkill) {
      filtered = filtered.filter(person =>
        person.skills && person.skills.some(skillAssignment =>
          skillAssignment.skill && skillAssignment.skill._id === filterSkill
        )
      );
    }

    // Filter by proficiency level
    if (filterProficiency && filterSkill) {
      const proficiencyLevels = {
        'Beginner': 1,
        'Intermediate': 2,
        'Advanced': 3,
        'Expert': 4
      };
      const minLevel = proficiencyLevels[filterProficiency] || 0;

      filtered = filtered.filter(person => {
        const skillAssignment = person.skills?.find(sa =>
          sa.skill && sa.skill._id === filterSkill
        );
        if (!skillAssignment) return false;
        const personLevel = proficiencyLevels[skillAssignment.proficiencyLevel] || 0;
        return personLevel >= minLevel;
      });
    }

    setFilteredPersonnel(filtered);
  };

  const handleCreate = () => {
    setEditingPersonnel(null);
    setShowForm(true);
  };

  const handleEdit = (person) => {
    setEditingPersonnel(person);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this personnel?')) {
      try {
        await personnelAPI.delete(id);
        fetchPersonnel();
      } catch (err) {
        setError('Failed to delete personnel');
        console.error(err);
      }
    }
  };

  const handleAssignSkill = (person) => {
    setSelectedPersonnel(person);
    setShowSkillModal(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingPersonnel(null);
    fetchPersonnel();
  };

  const handleSkillModalClose = () => {
    setShowSkillModal(false);
    setSelectedPersonnel(null);
    fetchPersonnel();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterExperience('');
    setFilterSkill('');
    setFilterProficiency('');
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

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading personnel data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2>Personnel Management</h2>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Add Personnel
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {/* Search and Filter Section */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '15px' }}>Search & Filter</h3>
        <div className="filter-grid">
          <div className="form-group">
            <label>Search (Name, Email, Role)</label>
            <input
              type="text"
              placeholder="Search personnel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="filter-input"
            />
          </div>

          <div className="form-group">
            <label>Experience Level</label>
            <select
              value={filterExperience}
              onChange={(e) => setFilterExperience(e.target.value)}
              className="filter-input"
            >
              <option value="">All Levels</option>
              <option value="Junior">Junior</option>
              <option value="Mid-Level">Mid-Level</option>
              <option value="Senior">Senior</option>
            </select>
          </div>

          <div className="form-group">
            <label>Skill</label>
            <select
              value={filterSkill}
              onChange={(e) => {
                setFilterSkill(e.target.value);
                if (!e.target.value) setFilterProficiency('');
              }}
              className="filter-input"
            >
              <option value="">All Skills</option>
              {availableSkills.map(skill => (
                <option key={skill._id} value={skill._id}>
                  {skill.name}
                </option>
              ))}
            </select>
          </div>

          {filterSkill && (
            <div className="form-group">
              <label>Minimum Proficiency</label>
              <select
                value={filterProficiency}
                onChange={(e) => setFilterProficiency(e.target.value)}
                className="filter-input"
              >
                <option value="">Any Level</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
          )}

          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              className="btn btn-secondary"
              onClick={clearFilters}
              style={{ width: '100%' }}
            >
              Clear Filters
            </button>
          </div>
        </div>

        {filteredPersonnel.length !== personnel.length && (
          <div style={{ marginTop: '10px', color: '#666', fontSize: '14px' }}>
            Showing {filteredPersonnel.length} of {personnel.length} personnel
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Personnel</h3>
          <div className="stat-value">{personnel.length}</div>
        </div>
        <div className="stat-card">
          <h3>Senior Level</h3>
          <div className="stat-value">
            {personnel.filter(p => p.experienceLevel === 'Senior').length}
          </div>
        </div>
        <div className="stat-card">
          <h3>Mid-Level</h3>
          <div className="stat-value">
            {personnel.filter(p => p.experienceLevel === 'Mid-Level').length}
          </div>
        </div>
        <div className="stat-card">
          <h3>Junior Level</h3>
          <div className="stat-value">
            {personnel.filter(p => p.experienceLevel === 'Junior').length}
          </div>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Experience</th>
              <th>Skills</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPersonnel.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  {personnel.length === 0
                    ? 'No personnel found. Create your first personnel member!'
                    : 'No personnel match the current filters. Try adjusting your search criteria.'}
                </td>
              </tr>
            ) : (
              filteredPersonnel.map((person) => (
                <tr key={person._id}>
                  <td>{person.name}</td>
                  <td>{person.email}</td>
                  <td>{person.role}</td>
                  <td>
                    <span className={`badge ${getProficiencyBadgeClass(person.experienceLevel)}`}>
                      {person.experienceLevel}
                    </span>
                  </td>
                  <td>
                    {person.skills && person.skills.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {person.skills.map((skillAssignment, idx) => (
                          <span
                            key={idx}
                            className={`badge ${getProficiencyBadgeClass(skillAssignment.proficiencyLevel)}`}
                            title={`${skillAssignment.skill?.name || 'Unknown'} - ${skillAssignment.proficiencyLevel}`}
                          >
                            {skillAssignment.skill?.name || 'Unknown'}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ color: '#999' }}>No skills</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleEdit(person)}
                      style={{ fontSize: '12px', padding: '5px 10px' }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleAssignSkill(person)}
                      style={{ fontSize: '12px', padding: '5px 10px' }}
                    >
                      Skills
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(person._id)}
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
        <PersonnelForm
          personnel={editingPersonnel}
          onClose={handleFormClose}
        />
      )}

      {showSkillModal && selectedPersonnel && (
        <SkillAssignmentModal
          personnel={selectedPersonnel}
          onClose={handleSkillModalClose}
        />
      )}
    </div>
  );
};

export default PersonnelList;
