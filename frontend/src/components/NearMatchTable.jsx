import React from 'react';

const NearMatchTable = ({ nearMatches }) => {
  if (!nearMatches || nearMatches.length === 0) {
    return (
      <div className="card">
        <h3>Near Matches</h3>
        <p style={{ color: '#999', fontStyle: 'italic' }}>
          No personnel meet the 50% match threshold for this project.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>Near Matches ({nearMatches.length})</h3>
      <p style={{ color: '#ffc107', marginBottom: '15px' }}>
        These personnel have at least 50% of required skills. Training recommendations are provided.
      </p>
      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Match %</th>
              <th>Missing Skills</th>
              <th>Under-Qualified Skills</th>
              <th>Training Recommendations</th>
            </tr>
          </thead>
          <tbody>
            {nearMatches.map((person) => (
              <tr key={person.personId}>
                <td><strong>{person.name}</strong></td>
                <td>{person.role}</td>
                <td>
                  <span className="badge badge-warning" style={{ fontSize: '14px' }}>
                    {person.matchPercentage}%
                  </span>
                </td>
                <td>
                  {person.missingSkills && person.missingSkills.length > 0 ? (
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
                      {person.missingSkills.map((skill, idx) => (
                        <li key={idx}>
                          <strong>{skill.skill}</strong> (Required: {skill.requiredLevel})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span style={{ color: '#999' }}>None</span>
                  )}
                </td>
                <td>
                  {person.underQualifiedSkills && person.underQualifiedSkills.length > 0 ? (
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
                      {person.underQualifiedSkills.map((skill, idx) => (
                        <li key={idx}>
                          <strong>{skill.skill}</strong>: {skill.currentLevel} → {skill.requiredLevel}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span style={{ color: '#999' }}>None</span>
                  )}
                </td>
                <td>
                  {person.trainingRecommendations && person.trainingRecommendations.length > 0 ? (
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
                      {person.trainingRecommendations.map((rec, idx) => (
                        <li key={idx} style={{ color: '#007bff' }}>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span style={{ color: '#999' }}>None</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default NearMatchTable;

