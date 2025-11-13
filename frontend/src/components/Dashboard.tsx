import React, { useEffect, useState } from 'react';
import { dashboardService, DashboardStats } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card">Loading dashboard...</div>;
  }

  if (!stats) {
    return <div className="card">Failed to load dashboard data</div>;
  }

  const workloadData = Object.entries(stats.workload_distribution).map(([domain, count]) => ({
    domain,
    count
  }));

  const statusData = Object.entries(stats.status_distribution).map(([status, count]) => ({
    status,
    count
  }));

  const priorityData = Object.entries(stats.priority_distribution).map(([priority, count]) => ({
    priority,
    count
  }));

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];

  return (
    <div>
      <h1 className="card-title" style={{ marginBottom: '2rem' }}>Ops Intelligence Dashboard</h1>
      
      <div className="grid grid-4">
        <div className="card">
          <h3>Total Tickets</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>{stats.total_tickets}</p>
        </div>
        <div className="card">
          <h3>Open Tickets</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffc107' }}>{stats.open_tickets}</p>
        </div>
        <div className="card">
          <h3>Resolved Tickets</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>{stats.resolved_tickets}</p>
        </div>
        <div className="card">
          <h3>MTTR (Hours)</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#17a2b8' }}>{stats.mttr_hours.toFixed(1)}</p>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3 className="card-title">Workload Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={workloadData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="domain" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="card-title">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3 className="card-title">Recurring Incidents</h3>
          {stats.recurring_incidents.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Pattern</th>
                  <th>Domain</th>
                  <th>Occurrences</th>
                  <th>Ticket IDs</th>
                </tr>
              </thead>
              <tbody>
                {stats.recurring_incidents.map((incident, idx) => (
                  <tr key={idx}>
                    <td>{incident.pattern}</td>
                    <td><span className={`badge badge-${incident.domain}`}>{incident.domain}</span></td>
                    <td>{incident.count}</td>
                    <td>{incident.ticket_ids.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No recurring incidents detected</p>
          )}
        </div>

        <div className="card">
          <h3 className="card-title">Last 24 Hours Activity</h3>
          {stats.recent_activities && stats.recent_activities.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Ticket</th>
                  <th>Activity</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_activities.slice(0, 12).map((a, idx) => (
                  <tr key={idx}>
                    <td>{new Date(a.at).toLocaleString()}</td>
                    <td>#{a.ticket_id}</td>
                    <td>{a.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No activity in the last 24 hours</p>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">AI Automation Impact</h3>
        <p style={{ fontSize: '1.5rem' }}>
          <strong>Time Saved:</strong> {stats.time_saved_hours.toFixed(2)} hours
        </p>
        <p style={{ marginTop: '0.5rem', color: '#6c757d' }}>
          Based on AI-driven automation and suggestions
        </p>
      </div>
    </div>
  );
};

export default Dashboard;

