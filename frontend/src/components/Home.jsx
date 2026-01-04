import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { personnelAPI, skillsAPI, projectsAPI } from '../services/api';

const Home = () => {
  const [stats, setStats] = useState({
    totalPersonnel: 0,
    totalSkills: 0,
    activeProjects: 0
  });
  const [recentPersonnel, setRecentPersonnel] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [personnelRes, skillsRes, projectsRes] = await Promise.all([
        personnelAPI.getAll(),
        skillsAPI.getAll(),
        projectsAPI.getAll()
      ]);

      const personnel = personnelRes.data || [];
      const skills = skillsRes.data || [];
      const projects = projectsRes.data || [];

      // Calculate stats
      setStats({
        totalPersonnel: personnel.length,
        totalSkills: skills.length,
        activeProjects: projects.filter(p => p.status === 'Active').length
      });

      // Get recent personnel (last 5, sorted by creation date)
      const sortedPersonnel = [...personnel]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      setRecentPersonnel(sortedPersonnel);

      // Get recent projects (last 5, sorted by creation date)
      const sortedProjects = [...projects]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      setRecentProjects(sortedProjects);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1 className="hero-title">Personnel Skills & Project Matching Specialists</h1>
          <p className="hero-tagline">
            Connecting Skilled Professionals with Project Requirements
          </p>
          <div className="hero-buttons">
            <Link to="/matching" className="btn-hero btn-hero-primary">View Matching</Link>
            <Link to="/projects" className="btn-hero btn-hero-secondary">Manage Projects</Link>
          </div>
        </div>
      </section>

      {/* What We Do Section */}
      <section className="what-we-do-section">
        <div className="container">
          <div className="what-we-do-content">
            <div className="what-we-do-text">
              <h2>What we do</h2>
              <p>
                We specialise in connecting skilled professionals with businesses in need of 
                technical expertise. Our intelligent matching system analyzes personnel capabilities, 
                project requirements, and skill gaps to ensure optimal resource allocation.
              </p>
              <p>
                Whether you're managing a consultancy, staffing projects, or building teams, 
                SkillMatch Pro provides the tools you need to make data-driven decisions, reduce 
                project delays, and maximize team productivity through intelligent skill matching 
                and comprehensive resource planning.
              </p>
            </div>
            <div className="what-we-do-image">
              <div className="professional-image-placeholder"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Summary Cards */}
      <section className="stats-section">
        <div className="container">
          <h2 className="section-title">System Overview</h2>
          {loading ? (
            <div className="loading-message">Loading statistics...</div>
          ) : (
            <div className="stats-grid">
              <div className="stat-card stat-card-professional">
                <div className="stat-icon-wrapper">
                  <svg className="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                </div>
                <div className="stat-value">{stats.totalPersonnel}</div>
                <div className="stat-label">Total Personnel</div>
              </div>
              <div className="stat-card stat-card-professional">
                <div className="stat-icon-wrapper">
                  <svg className="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                  </svg>
                </div>
                <div className="stat-value">{stats.totalSkills}</div>
                <div className="stat-label">Total Skills</div>
              </div>
              <div className="stat-card stat-card-professional">
                <div className="stat-icon-wrapper">
                  <svg className="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M9 11l3 3L22 4"></path>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                  </svg>
                </div>
                <div className="stat-value">{stats.activeProjects}</div>
                <div className="stat-label">Active Projects</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recent Activity Section */}
      <section className="activity-section">
        <div className="container">
          <h2 className="section-title">Recent Activity</h2>
          <div className="activity-grid">
            <div className="activity-card">
              <h3>Recently Added Personnel</h3>
              {loading ? (
                <div className="loading-message">Loading...</div>
              ) : recentPersonnel.length > 0 ? (
                <ul className="activity-list">
                  {recentPersonnel.map((person) => (
                    <li key={person._id} className="activity-item">
                      <div className="activity-item-content">
                        <strong>{person.name}</strong>
                        <span className="activity-meta">{person.role}</span>
                      </div>
                      <span className="activity-date">{formatDate(person.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-message">No personnel added yet</p>
              )}
            </div>

            <div className="activity-card">
              <h3>Recently Created Projects</h3>
              {loading ? (
                <div className="loading-message">Loading...</div>
              ) : recentProjects.length > 0 ? (
                <ul className="activity-list">
                  {recentProjects.map((project) => (
                    <li key={project._id} className="activity-item">
                      <div className="activity-item-content">
                        <strong>{project.name}</strong>
                        <span className="activity-meta">{project.status}</span>
                      </div>
                      <span className="activity-date">{formatDate(project.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-message">No projects created yet</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Navigation Section */}
      <section className="navigation-section">
        <div className="container">
          <h2 className="section-title">Quick Access</h2>
          <div className="quick-nav-grid">
            <Link to="/personnel" className="quick-nav-card">
              <h3>Personnel Management</h3>
              <p>Manage team members and their skills</p>
            </Link>
            <Link to="/projects" className="quick-nav-card">
              <h3>Projects</h3>
              <p>Create and manage project requirements</p>
            </Link>
            <Link to="/matching" className="quick-nav-card">
              <h3>Skill Matching</h3>
              <p>Find the best personnel for your projects</p>
            </Link>
            <Link to="/utilization" className="quick-nav-card">
              <h3>Utilization Dashboard</h3>
              <p>Track resource allocation and utilization</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

