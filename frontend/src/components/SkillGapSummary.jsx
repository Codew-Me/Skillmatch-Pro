import React from 'react';

const SkillGapSummary = ({ criticalSkillGaps }) => {
  if (!criticalSkillGaps || criticalSkillGaps.length === 0) {
    return (
      <div className="card">
        <h3>Critical Skill Gaps</h3>
        <p style={{ color: '#28a745', fontStyle: 'italic' }}>
          ✓ All required skills have at least one qualified personnel available.
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ borderLeft: '4px solid #dc3545' }}>
      <h3 style={{ color: '#dc3545' }}>Critical Skill Gaps ({criticalSkillGaps.length})</h3>
      <p style={{ color: '#dc3545', marginBottom: '15px', fontWeight: 'bold' }}>
        These skills have no qualified personnel available. Consider hiring or training.
      </p>
      <table className="table">
        <thead>
          <tr>
            <th>Skill</th>
            <th>Required Level</th>
            <th>Available Personnel</th>
            <th>Action Required</th>
          </tr>
        </thead>
        <tbody>
          {criticalSkillGaps.map((gap, idx) => (
            <tr key={idx} style={{ backgroundColor: '#fff5f5' }}>
              <td><strong>{gap.skill}</strong></td>
              <td>
                <span className="badge badge-primary">{gap.requiredLevel}</span>
              </td>
              <td>
                <span className="badge badge-danger">0</span>
              </td>
              <td>
                <span style={{ color: '#dc3545', fontWeight: 'bold' }}>
                  Immediate action needed
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SkillGapSummary;

