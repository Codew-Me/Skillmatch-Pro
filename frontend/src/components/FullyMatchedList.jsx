import React from 'react';

const FullyMatchedList = ({ fullyMatched }) => {
  if (!fullyMatched || fullyMatched.length === 0) {
    return (
      <div className="card">
        <h3>Fully Matched Personnel</h3>
        <p style={{ color: '#999', fontStyle: 'italic' }}>
          No personnel fully match all required skills for this project.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>Fully Matched Personnel ({fullyMatched.length})</h3>
      <p style={{ color: '#28a745', marginBottom: '15px' }}>
        These personnel have all required skills at the necessary proficiency levels.
      </p>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Match</th>
            <th>Skills Matched</th>
          </tr>
        </thead>
        <tbody>
          {fullyMatched.map((person) => (
            <tr key={person.personId}>
              <td><strong>{person.name}</strong></td>
              <td>{person.role}</td>
              <td>
                <span className="badge badge-success" style={{ fontSize: '14px' }}>
                  {person.matchPercentage}%
                </span>
              </td>
              <td>
                {person.matchedSkillsCount} / {person.totalRequiredSkills}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FullyMatchedList;

