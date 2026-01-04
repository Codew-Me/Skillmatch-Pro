import React, { useState, useEffect } from 'react';
import { matchingAPI, projectsAPI } from '../services/api';

const Matching = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [matches, setMatches] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await projectsAPI.getAll();
      setProjects(response.data);
    } catch (err) {
      setError('Failed to fetch projects');
      console.error(err);
    }
  };

  const handleMatch = async () => {
    if (!selectedProjectId) {
      setError('Please select a project');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await matchingAPI.matchProject(selectedProjectId);
      setMatches(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get matches');
    } finally {
      setLoading(false);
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

  const getMatchBadgeClass = (matched) => {
    return matched ? 'badge-success' : 'badge-danger';
  };

  const getMatchPercentageClass = (percentage) => {
    if (percentage >= 80) return 'badge-success';
    if (percentage >= 50) return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <div>
      <div className="page-header">
        <h2>Personnel Matching</h2>
      </div>

      <div className="card">
        <h3>Select Project to Match</h3>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', marginTop: '20px' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label>Project</label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name} ({project.status})
                </option>
              ))}
            </select>
          </div>
          <button
            className="btn btn-primary"
            onClick={handleMatch}
            disabled={loading || !selectedProjectId}
          >
            {loading ? 'Matching...' : 'Find Matches'}
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {matches && (
        <div>
          <div className="card">
            <h3>Project: {matches.project.name}</h3>
            <p>{matches.project.description || 'No description'}</p>
            <div style={{ marginTop: '15px' }}>
              <strong>Required Skills:</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                {matches.project.requiredSkills.map((reqSkill, idx) => (
                  <span key={idx} className="badge badge-primary">
                    {reqSkill.skillName} ({reqSkill.minProficiencyLevel}+)
                  </span>
                ))}
              </div>
            </div>
            <div style={{ marginTop: '15px', display: 'flex', gap: '20px' }}>
              <div>
                <strong>Total Matches:</strong> {matches.totalMatches}
              </div>
              <div>
                <strong>Perfect Matches:</strong> {matches.perfectMatches}
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Matched Personnel ({matches.matches.length})</h3>
            {matches.matches.length === 0 ? (
              <p style={{ color: '#999', marginTop: '10px' }}>No personnel match the requirements</p>
            ) : (
              <div style={{ marginTop: '20px' }}>
                {matches.matches.map((match, idx) => (
                  <div
                    key={idx}
                    style={{
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      padding: '20px',
                      marginBottom: '15px',
                      background: match.allSkillsMatched ? '#f0f9ff' : '#fff'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                      <div>
                        <h4 style={{ margin: 0, marginBottom: '5px' }}>
                          {match.personnel.name}
                          {match.allSkillsMatched && (
                            <span className="badge badge-success" style={{ marginLeft: '10px' }}>
                              Perfect Match
                            </span>
                          )}
                        </h4>
                        <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                          {match.personnel.email} | {match.personnel.role} | {match.personnel.experienceLevel}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div className={`badge ${getMatchPercentageClass(match.matchPercentage)}`} style={{ fontSize: '18px', padding: '8px 12px' }}>
                          {match.matchPercentage}%
                        </div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                          Match Score
                        </div>
                      </div>
                    </div>

                    <div>
                      <strong>Skill Matches:</strong>
                      <div style={{ marginTop: '10px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '10px' }}>
                        {match.matchedSkills.map((skillMatch, skillIdx) => (
                          <div
                            key={skillIdx}
                            style={{
                              padding: '10px',
                              background: skillMatch.matched ? '#d4edda' : '#f8d7da',
                              borderRadius: '5px',
                              border: `1px solid ${skillMatch.matched ? '#c3e6cb' : '#f5c6cb'}`
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                              <strong>{skillMatch.skillName}</strong>
                              <span className={`badge ${getMatchBadgeClass(skillMatch.matched)}`}>
                                {skillMatch.matched ? '✓' : '✗'}
                              </span>
                            </div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              Required: {skillMatch.requiredLevel}
                              {skillMatch.personLevel && (
                                <> | Has: {skillMatch.personLevel}</>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Matching;

