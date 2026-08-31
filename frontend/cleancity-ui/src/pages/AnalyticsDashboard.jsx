import { useState, useEffect } from 'react';
import { analyticsApi } from '../api/analyticsApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const stats = await analyticsApi.get();
        setData(stats);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading analytics...</div>;
  }

  if (!data) {
    return <div style={{ padding: '20px', color: '#ef4444' }}>Failed to load analytics data.</div>;
  }

  // Chart configuration colors (respecting theme colors)
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const textColor = isDark ? '#f8fafc' : '#1e293b';

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor, font: { weight: '600', family: 'Plus Jakarta Sans' } }
      }
    },
    scales: {
      x: { grid: { color: gridColor }, ticks: { color: textColor } },
      y: { grid: { color: gridColor }, ticks: { color: textColor } }
    }
  };

  // 1. Complaints by Month (Line)
  const monthLabels = Object.keys(data.complaintsByMonth || {});
  const monthValues = Object.values(data.complaintsByMonth || {});
  const lineData = {
    labels: monthLabels,
    datasets: [{
      label: 'Monthly Submissions',
      data: monthValues,
      borderColor: '#0f766e',
      backgroundColor: 'rgba(15, 118, 110, 0.2)',
      tension: 0.3,
      fill: true
    }]
  };

  // 2. Complaints by Ward (Bar)
  const wardLabels = Object.keys(data.complaintsByWard || {});
  const wardValues = Object.values(data.complaintsByWard || {});
  const wardData = {
    labels: wardLabels,
    datasets: [{
      label: 'Complaints',
      data: wardValues,
      backgroundColor: '#0284c7',
      borderRadius: 6
    }]
  };

  // 3. Issue Types (Doughnut)
  const issueLabels = Object.keys(data.complaintsByIssueType || {}).map(k => k.replaceAll('_', ' '));
  const issueValues = Object.values(data.complaintsByIssueType || {});
  const issueData = {
    labels: issueLabels,
    datasets: [{
      data: issueValues,
      backgroundColor: ['#0f766e', '#0284c7', '#f59e0b', '#ef4444', '#10b981', '#6366f1'],
      borderWidth: 1
    }]
  };

  // 4. Severity Distribution (Bar)
  const severityLabels = Object.keys(data.severityDistribution || {}).map(s => `Level ${s}`);
  const severityValues = Object.values(data.severityDistribution || {});
  const severityData = {
    labels: severityLabels,
    datasets: [{
      label: 'Severity Level Count',
      data: severityValues,
      backgroundColor: '#f59e0b',
      borderRadius: 6
    }]
  };

  return (
    <>
      <PageHeader eyebrow="Administration" title="Analytics Dashboard" />
      
      <div style={{ display: 'grid', gap: '24px' }}>
        {/* Metric Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div className="stat">
            <span>Total Registered</span>
            <strong>{data.totalComplaints}</strong>
          </div>
          <div className="stat" style={{ borderLeft: '4px solid #ef4444' }}>
            <span>Unresolved Cases</span>
            <strong style={{ color: '#ef4444' }}>{data.pendingCount + data.escalatedCount}</strong>
          </div>
          <div className="stat" style={{ borderLeft: '4px solid #f59e0b' }}>
            <span>In Progress / Assigned</span>
            <strong style={{ color: '#f59e0b' }}>{data.assignedCount + data.inProgressCount}</strong>
          </div>
          <div className="stat" style={{ borderLeft: '4px solid #10b981' }}>
            <span>Successfully Resolved</span>
            <strong style={{ color: '#10b981' }}>{data.resolvedCount}</strong>
          </div>
          <div className="stat" style={{ borderLeft: '4px solid #0284c7' }}>
            <span>Avg Resolution Time</span>
            <strong style={{ color: '#0284c7' }}>{data.avgResolutionHours} hrs</strong>
          </div>
          <div className="stat" style={{ borderLeft: '4px solid #2dd4bf' }}>
            <span>AI Verified Uploads</span>
            <strong style={{ color: '#2dd4bf' }}>{data.aiAnalyzedCount}</strong>
          </div>
        </div>

        {/* Charts Grid Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: '24px' }}>
          {/* Chart 1 */}
          <div className="panel" style={{ height: '340px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px' }}>
              Submission Volume Trend
            </h3>
            <div style={{ flex: 1, position: 'relative' }}>
              <Line data={lineData} options={chartOptions} />
            </div>
          </div>

          {/* Chart 2 */}
          <div className="panel" style={{ height: '340px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px' }}>
              Complaints By Administrative Ward
            </h3>
            <div style={{ flex: 1, position: 'relative' }}>
              <Bar data={wardData} options={chartOptions} />
            </div>
          </div>

          {/* Chart 3 */}
          <div className="panel" style={{ height: '340px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px' }}>
              Report Severity Distribution
            </h3>
            <div style={{ flex: 1, position: 'relative' }}>
              <Bar data={severityData} options={chartOptions} />
            </div>
          </div>

          {/* Chart 4 */}
          <div className="panel" style={{ height: '340px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px' }}>
              Complaints By Sanitation Issue Type
            </h3>
            <div style={{ flex: 1, position: 'relative', display: 'flex', justifyContent: 'center' }}>
              <Doughnut 
                data={issueData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: { color: textColor, font: { weight: '600', family: 'Plus Jakarta Sans' } }
                    }
                  }
                }} 
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
