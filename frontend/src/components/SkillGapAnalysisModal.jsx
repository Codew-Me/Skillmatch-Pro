import React, { useState, useEffect } from 'react';
import { projectsAPI } from '../services/api';
import FullyMatchedList from './FullyMatchedList';
import NearMatchTable from './NearMatchTable';
import SkillGapSummary from './SkillGapSummary';

const SkillGapAnalysisModal = ({ project, onClose }) => {
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (project && project._id) {
      fetchSkillGapAnalysis();
    }
  }, [project]);

  const fetchSkillGapAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await projectsAPI.getSkillGapAnalysis(project._id);
      setAnalysisData(response.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to fetch skill gap analysis';
      setError(errorMsg);
      console.error('Error fetching skill gap analysis:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal" style={{ display: 'block' }}>
      <div className="modal-content" style={{ maxWidth: '95%', maxHeight: '90vh', overflow: 'auto' }}>
        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Skill Gap Analysis: {project?.name}</h2>
          <button className="btn btn-secondary" onClick={onClose} style={{ fontSize: '18px', padding: '5px 15px' }}>
            ×
          </button>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>Loading skill gap analysis...</p>
          </div>
        )}

        {error && (
          <div className="error" style={{ marginBottom: '20px' }}>
            {error}
          </div>
        )}

        {!loading && !error && analysisData && (
          <div>
            {/* Project Info */}
            <div className="card" style={{ marginBottom: '20px', backgroundColor: '#f8f9fa' }}>
              <h3 style={{ marginBottom: '10px' }}>Project: {analysisData.project.name}</h3>
              <p style={{ margin: 0, color: '#666' }}>Analyzing personnel skills against project requirements</p>
            </div>

            {/* Critical Skill Gaps - Show first as it's most important */}
            <div style={{ marginBottom: '20px' }}>
              <SkillGapSummary criticalSkillGaps={analysisData.criticalSkillGaps} />
            </div>

            {/* Fully Matched Personnel */}
            <div style={{ marginBottom: '20px' }}>
              <FullyMatchedList fullyMatched={analysisData.fullyMatched} />
            </div>

            {/* Near Matches */}
            <div style={{ marginBottom: '20px' }}>
              <NearMatchTable nearMatches={analysisData.nearMatches} />
            </div>

            {/* Summary Message */}
            {analysisData.message && (
              <div className="card" style={{ backgroundColor: '#fff3cd', borderLeft: '4px solid #ffc107' }}>
                <p style={{ margin: 0, color: '#856404' }}>{analysisData.message}</p>
              </div>
            )}
          </div>
        )}

        <div className="modal-footer" style={{ marginTop: '20px', textAlign: 'right' }}>
          <button className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SkillGapAnalysisModal;

