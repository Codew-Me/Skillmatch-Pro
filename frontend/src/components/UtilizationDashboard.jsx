import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { utilizationAPI } from '../services/api';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const UtilizationDashboard = () => {
  const [utilizationData, setUtilizationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [months, setMonths] = useState(3);

  useEffect(() => {
    fetchUtilizationData();
  }, [months]);

  const fetchUtilizationData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await utilizationAPI.getUtilization(months);
      setUtilizationData(response.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to fetch utilization data';
      setError(errorMsg);
      console.error('Error fetching utilization data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data
  const chartData = {
    labels: utilizationData.map(item => item.name),
    datasets: [
      {
        label: 'Utilization %',
        data: utilizationData.map(item => item.utilizationPercentage),
        backgroundColor: utilizationData.map(item => {
          if (item.utilizationPercentage < 50) {
            return 'rgba(255, 99, 132, 0.6)'; // Red - Underutilized
          } else if (item.utilizationPercentage <= 80) {
            return 'rgba(54, 162, 235, 0.6)'; // Blue - Optimal
          } else {
            return 'rgba(255, 159, 64, 0.6)'; // Orange - Overutilized
          }
        }),
        borderColor: utilizationData.map(item => {
          if (item.utilizationPercentage < 50) {
            return 'rgba(255, 99, 132, 1)';
          } else if (item.utilizationPercentage <= 80) {
            return 'rgba(54, 162, 235, 1)';
          } else {
            return 'rgba(255, 159, 64, 1)';
          }
        }),
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: `Personnel Utilization - Next ${months} Month${months > 1 ? 's' : ''}`,
        font: {
          size: 18,
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const index = context.dataIndex;
            const item = utilizationData[index];
            return [
              `Utilization: ${item.utilizationPercentage}%`,
              `Allocated Days: ${item.allocatedDays}`
            ];
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Utilization Percentage (%)'
        },
        ticks: {
          callback: function(value) {
            return value + '%';
          }
        }
      },
      x: {
        title: {
          display: true,
          text: 'Personnel'
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45
        }
      }
    }
  };

  // Calculate statistics
  const stats = {
    total: utilizationData.length,
    underutilized: utilizationData.filter(p => p.utilizationPercentage < 50).length,
    optimal: utilizationData.filter(p => p.utilizationPercentage >= 50 && p.utilizationPercentage <= 80).length,
    overutilized: utilizationData.filter(p => p.utilizationPercentage > 80).length,
    average: utilizationData.length > 0
      ? Math.round(utilizationData.reduce((sum, p) => sum + p.utilizationPercentage, 0) / utilizationData.length)
      : 0
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading utilization data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2>Personnel Utilization Dashboard</h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <label htmlFor="months-select" style={{ fontWeight: 'bold' }}>
            Period:
          </label>
          <select
            id="months-select"
            value={months}
            onChange={(e) => setMonths(parseInt(e.target.value))}
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              border: '1px solid #ddd',
              fontSize: '14px'
            }}
          >
            <option value={1}>1 Month</option>
            <option value={3}>3 Months</option>
            <option value={6}>6 Months</option>
            <option value={12}>12 Months</option>
          </select>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Personnel</h3>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #dc3545' }}>
          <h3>Underutilized (&lt;50%)</h3>
          <div className="stat-value" style={{ color: '#dc3545' }}>{stats.underutilized}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #007bff' }}>
          <h3>Optimal (50-80%)</h3>
          <div className="stat-value" style={{ color: '#007bff' }}>{stats.optimal}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #ffc107' }}>
          <h3>Overutilized (&gt;80%)</h3>
          <div className="stat-value" style={{ color: '#ffc107' }}>{stats.overutilized}</div>
        </div>
        <div className="stat-card">
          <h3>Average Utilization</h3>
          <div className="stat-value">{stats.average}%</div>
        </div>
      </div>

      {/* Legend */}
      <div className="card" style={{ marginBottom: '20px', padding: '15px' }}>
        <h3 style={{ marginBottom: '10px', fontSize: '16px' }}>Color Legend</h3>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '20px', height: '20px', backgroundColor: 'rgba(255, 99, 132, 0.6)', border: '1px solid rgba(255, 99, 132, 1)' }}></div>
            <span>Underutilized (&lt;50%)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '20px', height: '20px', backgroundColor: 'rgba(54, 162, 235, 0.6)', border: '1px solid rgba(54, 162, 235, 1)' }}></div>
            <span>Optimal (50-80%)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '20px', height: '20px', backgroundColor: 'rgba(255, 159, 64, 0.6)', border: '1px solid rgba(255, 159, 64, 1)' }}></div>
            <span>Overutilized (&gt;80%)</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      {utilizationData.length > 0 ? (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ height: '500px', position: 'relative' }}>
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>
      ) : (
        <div className="card">
          <p style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            No utilization data available. Personnel need to be allocated to projects.
          </p>
        </div>
      )}

      {/* Data Table */}
      {utilizationData.length > 0 && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>Detailed Utilization Data</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Allocated Days</th>
                  <th>Utilization %</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {utilizationData.map((item) => {
                  let status = '';
                  let statusClass = '';
                  if (item.utilizationPercentage < 50) {
                    status = 'Underutilized';
                    statusClass = 'badge-danger';
                  } else if (item.utilizationPercentage <= 80) {
                    status = 'Optimal';
                    statusClass = 'badge-success';
                  } else {
                    status = 'Overutilized';
                    statusClass = 'badge-warning';
                  }

                  return (
                    <tr key={item.personnelId}>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.role}</td>
                      <td>{item.allocatedDays}</td>
                      <td>
                        <span className={`badge ${statusClass}`}>
                          {item.utilizationPercentage}%
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${statusClass}`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default UtilizationDashboard;

