import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeft, Droplets, Info } from 'lucide-react';
import { api } from '../api/client.js';
import { LoadingState } from '../components/LoadingState.jsx';
import { PlantIllustration } from '../components/PlantIllustration.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  confidenceGapLabel,
  formatRelativeDays,
  formatShortDate,
  statusColor,
} from '../utils/format.js';

export function SkillDetailPage() {
  const { skill } = useParams();
  const { theme } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getSkillDetail(skill)
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [skill]);

  if (loading) return <LoadingState label={`Loading ${skill} history…`} />;
  if (error) {
    return (
      <div>
        <Link to="/garden" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
          <ArrowLeft size={15} /> Back to Garden
        </Link>
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      </div>
    );
  }

  const gridColor = theme === 'dark' ? '#263930' : '#dfd9c9';
  const tickColor = theme === 'dark' ? '#a5b7ac' : '#4b5d54';
  const accent = theme === 'dark' ? data.meta.accentDark : data.meta.accent;
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#1c2c25' : '#fffdf7',
    border: `1px solid ${theme === 'dark' ? '#3a5247' : '#c5bca4'}`,
    borderRadius: 10,
    fontSize: 13,
  };

  const historyChartData = (data.history || []).map((item) => ({
    label: `#${item.attemptNumber} (${formatShortDate(item.practicedAt)})`,
    score: item.score,
    confidence: item.confidencePercent,
    accuracy: item.accuracy,
  }));

  const fb = data.formulaBreakdown;

  return (
    <div>
      <Link to="/garden" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={15} /> Back to Skill Garden
      </Link>

      <section className="card-elevated detail-hero">
        <div className="plant-stage" style={{ minHeight: 190 }}>
          <PlantIllustration
            skill={data.skill}
            healthScore={data.healthScore}
            status={data.status}
            size={146}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <span className={`pill pill-${data.status}`} style={{ marginBottom: 8 }}>
                {data.statusLabel}
              </span>
              <h1 className="page-title">{data.meta.name}</h1>
              <p className="plant-latin" style={{ fontSize: '0.92rem' }}>
                {data.meta.plantName} · {data.meta.latinName}
              </p>
            </div>
            <Link to={`/challenge/${data.skill}`} className="btn btn-primary btn-lg">
              <Droplets size={17} /> Start Timed Challenge
            </Link>
          </div>

          <p style={{ color: 'var(--text-muted)', maxWidth: 640 }}>
            {data.meta.description}
          </p>

          <div className="kpi-grid" style={{ marginBottom: 0 }}>
            <div className="kpi-card" style={{ padding: 14 }}>
              <div className="kpi-label">Health</div>
              <div
                className="kpi-value"
                style={{
                  fontSize: '1.55rem',
                  color: statusColor(data.status, theme),
                }}
              >
                {data.healthScore}%
              </div>
              <div className="kpi-note">Decay: {data.decayScore}</div>
            </div>
            <div className="kpi-card" style={{ padding: 14 }}>
              <div className="kpi-label">Personal Best</div>
              <div className="kpi-value" style={{ fontSize: '1.55rem' }}>
                {data.practiced ? `${data.personalBest}%` : '—'}
              </div>
              <div className="kpi-note">{data.practiceCount} sessions</div>
            </div>
            <div className="kpi-card" style={{ padding: 14 }}>
              <div className="kpi-label">Latest Score</div>
              <div className="kpi-value" style={{ fontSize: '1.55rem' }}>
                {data.practiced ? `${data.latestScore}%` : '—'}
              </div>
              <div className="kpi-note">
                {formatRelativeDays(data.daysSinceLastPractice)}
              </div>
            </div>
            <div className="kpi-card" style={{ padding: 14 }}>
              <div className="kpi-label">Calibration Gap</div>
              <div className="kpi-value" style={{ fontSize: '1.55rem' }}>
                {data.averageConfidenceGap !== null
                  ? `${data.averageConfidenceGap > 0 ? '+' : ''}${data.averageConfidenceGap}%`
                  : '—'}
              </div>
              <div className="kpi-note">
                {confidenceGapLabel(data.averageConfidenceGap)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="charts-grid">
        <section className="card">
          <h2 style={{ fontSize: '1.3rem' }}>Score History</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Your score (correctness + speed) compared with your pre-challenge
            confidence rating.
          </p>
          {historyChartData.length === 0 ? (
            <div
              style={{
                height: 240,
                display: 'grid',
                placeItems: 'center',
                color: 'var(--text-soft)',
                fontSize: '0.9rem',
                textAlign: 'center',
                padding: 20,
              }}
            >
              Complete a {data.meta.name} challenge to plot your first score
              point.
            </div>
          ) : (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyChartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="label" stroke={tickColor} fontSize={12} padding={{ left: 20, right: 20 }} />
                  <YAxis domain={[0, 100]} stroke={tickColor} fontSize={12} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Actual Score (%)"
                    stroke={accent}
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="confidence"
                    name="Confidence (%)"
                    stroke={theme === 'dark' ? '#e5ad4d' : '#9a6523'}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <h2 style={{ fontSize: '1.3rem' }}>Forgetting Forecast</h2>
            <span className="pill pill-estimate">Estimate</span>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>
            {data.forecast.message}
          </p>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.forecast.points} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="label" stroke={tickColor} fontSize={12} />
                <YAxis domain={[0, 100]} stroke={tickColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine
                  y={data.forecast.threshold}
                  stroke={theme === 'dark' ? '#ef7c6b' : '#b84a39'}
                  strokeDasharray="4 4"
                  label={{
                    value: 'Needs practice (50%)',
                    position: 'insideTopRight',
                    fill: theme === 'dark' ? '#ef7c6b' : '#b84a39',
                    fontSize: 11,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="healthScore"
                  name="Estimated Health (%)"
                  stroke={accent}
                  fill={accent}
                  fillOpacity={0.18}
                  strokeWidth={2.5}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-soft)',
              marginTop: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Info size={14} style={{ flexShrink: 0 }} />
            This curve is a simplified estimate—not a medical or cognitive guarantee.
          </p>
        </section>
      </div>

      {/* Decay Formula Breakdown */}
      <section className="card" style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: '1.25rem' }}>How this decay score is calculated</h2>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 4 }}>
          <code className="mono">
            health = round((0.55 × best + 0.45 × latest) × exp(-days / stability))
          </code>
          {' · '}
          <code className="mono">decay = 100 − health</code>
        </p>

        <div className="formula-grid">
          <div className="formula-step">
            <div className="kpi-label">Mastery Base</div>
            <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 600 }}>
              {fb.masteryBase}%
            </div>
            <div className="field-hint">
              0.55 × {fb.personalBest} + 0.45 × {fb.latestScore}
            </div>
          </div>
          <div className="formula-step">
            <div className="kpi-label">Retention Factor</div>
            <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 600 }}>
              {fb.retentionFactor}
            </div>
            <div className="field-hint">
              {fb.daysSinceLastPractice} days idle · stability {fb.stabilityDays}d
            </div>
          </div>
          <div className="formula-step">
            <div className="kpi-label">Result</div>
            <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 600 }}>
              {data.healthScore}% health / {data.decayScore} decay
            </div>
            <div className="field-hint">Status: {data.statusLabel}</div>
          </div>
        </div>
      </section>

      {/* Past Attempts Table */}
      <section className="card">
        <h2 style={{ fontSize: '1.25rem' }}>Practice Log</h2>
        {data.history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', marginTop: 10, fontSize: '0.9rem' }}>
            No completed sessions yet for {data.meta.name}.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Confidence</th>
                  <th>Gap</th>
                  <th>Avg Time</th>
                </tr>
              </thead>
              <tbody>
                {[...data.history].reverse().map((attempt) => (
                  <tr key={attempt.id}>
                    <td>{formatShortDate(attempt.practicedAt)}</td>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {attempt.score}%
                    </td>
                    <td className="mono">
                      {attempt.correctCount}/{attempt.questionsCount} ({attempt.accuracy}%)
                    </td>
                    <td className="mono">{attempt.confidencePercent}%</td>
                    <td>
                      <span
                        className={`pill ${
                          attempt.confidenceGap <= -10
                            ? 'pill-faded'
                            : attempt.confidenceGap >= 10
                              ? 'pill-thriving'
                              : 'pill-steady'
                        }`}
                      >
                        {attempt.confidenceGap > 0 ? '+' : ''}
                        {attempt.confidenceGap}%
                      </span>
                    </td>
                    <td className="mono">{attempt.avgTimeSec}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
