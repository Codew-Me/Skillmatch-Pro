import React, { useState, useEffect } from 'react';
import { projectsAPI, skillsAPI } from '../services/api';
import ProjectForm from './ProjectForm';
import RequiredSkillModal from './RequiredSkillModal';
import SkillGapAnalysisModal from './SkillGapAnalysisModal';

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showGapAnalysisModal, setShowGapAnalysisModal] = useState(false);
  const [selectedProjectForAnalysis, setSelectedProjectForAnalysis] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectsAPI.getAll();
      setProjects(response.data);
      setError(null);
      console.log('Fetched projects:', response.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to fetch projects';
      setError(`Failed to fetch projects: ${errorMsg}`);
      console.error('Error fetching projects:', err);
      console.error('Error details:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingProject(null);
    setShowForm(true);
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await projectsAPI.delete(id);
        fetchProjects();
      } catch (err) {
        setError('Failed to delete project');
        console.error(err);
      }
    }
  };

  const handleManageSkills = (project) => {
    setSelectedProject(project);
    setShowSkillModal(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProject(null);
    fetchProjects();
  };

  const handleSkillModalClose = () => {
    setShowSkillModal(false);
    setSelectedProject(null);
    fetchProjects();
  };

  const handleViewGapAnalysis = (project) => {
    setSelectedProjectForAnalysis(project);
    setShowGapAnalysisModal(true);
  };

  const handleGapAnalysisModalClose = () => {
    setShowGapAnalysisModal(false);
    setSelectedProjectForAnalysis(null);
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      'Planning': 'badge-info',
      'Active': 'badge-success',
      'Completed': 'badge-secondary'
    };
    return classes[status] || 'badge-secondary';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading projects data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2>Project Management</h2>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Add Project
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Projects</h3>
          <div className="stat-value">{projects.length}</div>
        </div>
        <div className="stat-card">
          <h3>Active</h3>
          <div className="stat-value">
            {projects.filter(p => p.status === 'Active').length}
          </div>
        </div>
        <div className="stat-card">
          <h3>Planning</h3>
          <div className="stat-value">
            {projects.filter(p => p.status === 'Planning').length}
          </div>
        </div>
        <div className="stat-card">
          <h3>Completed</h3>
          <div className="stat-value">
            {projects.filter(p => p.status === 'Completed').length}
          </div>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Description</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Required Skills</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                  No projects found. Create your first project!
                </td>
              </tr>
            ) : (
              projects.map((project) => (
                <tr key={project._id}>
                  <td><strong>{project.name}</strong></td>
                  <td>{project.description || <span style={{ color: '#999' }}>No description</span>}</td>
                  <td>{formatDate(project.startDate)}</td>
                  <td>{formatDate(project.endDate)}</td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(project.status)}`}>
                      {project.status}
                    </span>
                  </td>
                  <td>
                    {project.requiredSkills && project.requiredSkills.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {project.requiredSkills.map((reqSkill, idx) => (
                          <span
                            key={idx}
                            className="badge badge-primary"
                            title={`Minimum: ${reqSkill.minProficiencyLevel}`}
                          >
                            {reqSkill.skill?.name || 'Unknown'} ({reqSkill.minProficiencyLevel}+)
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ color: '#999' }}>No skills required</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleEdit(project)}
                      style={{ fontSize: '12px', padding: '5px 10px', marginRight: '5px' }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleManageSkills(project)}
                      style={{ fontSize: '12px', padding: '5px 10px', marginRight: '5px' }}
                    >
                      Skills
                    </button>
                    <button
                      className="btn btn-info"
                      onClick={() => handleViewGapAnalysis(project)}
                      style={{ fontSize: '12px', padding: '5px 10px', marginRight: '5px' }}
                      title="View Skill Gap Analysis"
                    >
                      Gap Analysis
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(project._id)}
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
        <ProjectForm
          project={editingProject}
          onClose={handleFormClose}
        />
      )}

      {showSkillModal && selectedProject && (
        <RequiredSkillModal
          project={selectedProject}
          onClose={handleSkillModalClose}
        />
      )}

      {showGapAnalysisModal && selectedProjectForAnalysis && (
        <SkillGapAnalysisModal
          project={selectedProjectForAnalysis}
          onClose={handleGapAnalysisModalClose}
        />
      )}
    </div>
  );
};

export default ProjectList;

