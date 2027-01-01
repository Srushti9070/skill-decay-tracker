import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { api } from '../api/client.js';
import { LoadingState } from '../components/LoadingState.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { confidenceGapLabel } from '../utils/format.js';

export function AnalyticsPage() {
  const { theme } = useTheme();
  const [forecast, setForecast] = useState(null);
  const [cvr, setCvr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getForecast(), api.getConfidenceVsReality()])
      .then(([forecastData, cvrData]) => {
        setForecast(forecastData);
        setCvr(cvrData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Computing forecasts and calibration…" />;
  if (error) {
    return (
      <div className="alert alert-error" role="alert">
        {error}
      </div>
    );
  }

  const gridColor = theme === 'dark' ? '#263930' : '#dfd9c9';
  const tickColor = theme === 'dark' ? '#a5b7ac' : '#4b5d54';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#1c2c25' : '#fffdf7',
    border: `1px solid ${theme === 'dark' ? '#3a5247' : '#c5bca4'}`,
    borderRadius: 10,
    fontSize: 13,
  };

  const cvrSkillData = (cvr?.bySkill || []).filter((s) => s.attempts > 0);
  const practicedForecastSkills = (forecast?.skills || []).filter((s) => s.practiced);

  return (
    <div>
      <header className="page-header">
        <div>
          <span className="pill pill-estimate" style={{ marginBottom: 8 }}>
            Forecast &amp; Calibration
          </span>
          <h1 className="page-title">Forgetting Forecast &amp; Confidence vs Reality</h1>
          <p className="page-subtitle">
            Spot which skills may fade soon and whether your confidence matches
            your actual performance without AI.
          </p>
        </div>
      </header>

      {/* Forgetting Forecast Section */}
      <section className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <h2 style={{ fontSize: '1.4rem' }}>30-Day Forgetting Forecast</h2>
          <span className="pill pill-estimate">Estimate Only</span>
        </div>
        <div className="alert alert-info" style={{ marginTop: 12 }}>
          <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{forecast.disclaimer}</span>
        </div>

        {practicedForecastSkills.length === 0 ? (
          <div
            style={{
              padding: '38px 20px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              background: 'var(--bg)',
              borderRadius: 'var(--radius-md)',
              marginTop: 14,
            }}
          >
            Complete at least one challenge to plot your 30-day forgetting
            forecast curves.
          </div>
        ) : (
          <div className="chart-box" style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecast.timeline} margin={{ top: 14, right: 24, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="label" stroke={tickColor} fontSize={12} padding={{ left: 16, right: 16 }} />
                <YAxis domain={[0, 100]} stroke={tickColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <ReferenceLine
                  y={forecast.threshold}
                  stroke={theme === 'dark' ? '#ef7c6b' : '#b84a39'}
                  strokeDasharray="4 4"
                />
                {practicedForecastSkills.map((sf) => (
                  <Line
                    key={sf.skill}
                    type="monotone"
                    dataKey={sf.skill}
                    name={`${sf.skillName} (est.)`}
                    stroke={theme === 'dark' ? sf.accentDark : sf.accent}
                    strokeWidth={2.8}
                    dot={{ r: 4.5 }}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Health Today</th>
                <th>Stability (est.)</th>
                <th>Forecast Window (Estimate)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {forecast.skills.map((sf) => (
                <tr key={sf.skill}>
                  <td>
                    <strong>{sf.skillName}</strong>{' '}
                    <span className="plant-latin">· {sf.plantName}</span>
                  </td>
                  <td className="mono">{sf.healthScore}%</td>
                  <td className="mono">
                    {sf.practiced ? `~${sf.stabilityDays}d` : '—'}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                    {sf.message}
                  </td>
                  <td>
                    <Link
                      to={`/challenge/${sf.skill}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Practice
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Confidence vs Reality Section */}
      <section className="card">
        <h2 style={{ fontSize: '1.4rem' }}>Confidence vs Reality</h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 4 }}>
          Average expected confidence before each challenge compared with your
          actual server-graded score.
        </p>

        <div className="kpi-grid" style={{ marginTop: 16 }}>
          <div className="kpi-card">
            <div className="kpi-label">Sessions Analyzed</div>
            <div className="kpi-value">{cvr.summary.totalSessions}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Avg Confidence</div>
            <div className="kpi-value">
              {cvr.summary.avgConfidence !== null
                ? `${cvr.summary.avgConfidence}%`
                : '—'}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Avg Actual Score</div>
            <div className="kpi-value">
              {cvr.summary.avgScore !== null ? `${cvr.summary.avgScore}%` : '—'}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Calibration</div>
            <div className="kpi-value" style={{ fontSize: '1.5rem' }}>
              {cvr.summary.calibrationGap !== null
                ? `${cvr.summary.calibrationGap > 0 ? '+' : ''}${cvr.summary.calibrationGap}%`
                : '—'}
            </div>
            <div className="kpi-note">
              {confidenceGapLabel(cvr.summary.calibrationGap)}
            </div>
          </div>
        </div>

        {cvrSkillData.length === 0 ? (
          <div
            style={{
              padding: '38px 20px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              background: 'var(--bg)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            Complete at least one timed challenge to see your Confidence vs
            Reality chart.
          </div>
        ) : (
          <div className="chart-box" style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cvrSkillData} margin={{ top: 10, right: 20, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="skillName" stroke={tickColor} fontSize={12} />
                <YAxis domain={[0, 100]} stroke={tickColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Bar
                  dataKey="avgConfidence"
                  name="Avg Confidence (%)"
                  fill={theme === 'dark' ? '#e5ad4d' : '#b8822e'}
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="avgScore"
                  name="Avg Actual Score (%)"
                  fill={theme === 'dark' ? '#5bbf78' : '#256438'}
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
