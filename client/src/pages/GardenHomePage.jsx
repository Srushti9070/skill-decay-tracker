import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Clock,
  Droplets,
  Sparkles,
} from 'lucide-react';
import { api } from '../api/client.js';
import { LoadingState } from '../components/LoadingState.jsx';
import { PlantIllustration } from '../components/PlantIllustration.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { formatRelativeDays, statusColor } from '../utils/format.js';

export function GardenHomePage() {
  const { user, reminders, refreshReminders } = useAuth();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [overview, setOverview] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const data = await api.getOverview();
      setOverview(data);
      await refreshReminders();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [refreshReminders]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDismissBanner = async (skill, name) => {
    try {
      await api.dismissReminder(skill);
      await refreshReminders();
      showToast(`Dismissed ${name} reminder for 24h.`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingState label="Checking your Skill Garden…" />;

  if (error) {
    return (
      <div className="alert alert-error" role="alert">
        {error}
      </div>
    );
  }

  const activeSkills = (overview?.skills || []).filter((s) => s.selected);
  const filteredSkills =
    categoryFilter === 'all'
      ? activeSkills
      : activeSkills.filter((s) => s.meta.category === categoryFilter);
  const otherSkills = (overview?.skills || []).filter((s) => !s.selected);
  const topReminder = reminders[0];

  const categoryTabs = [
    { id: 'all', label: `All (${activeSkills.length})` },
    {
      id: 'javascript',
      label: `JS Core (${activeSkills.filter((s) => s.meta.category === 'javascript').length})`,
    },
    {
      id: 'dsa',
      label: `DSA / LeetCode (${activeSkills.filter((s) => s.meta.category === 'dsa').length})`,
    },
    {
      id: 'cs_foundations',
      label: `SQL & Big-O (${activeSkills.filter((s) => s.meta.category === 'cs_foundations').length})`,
    },
  ].filter((tab) => tab.id === 'all' || !tab.label.endsWith('(0)'));

  const firstName = user?.name?.split(' ')[0] || 'coder';

  return (
    <div>
      <header className="page-header">
        <div>
          <span className="pill pill-neutral" style={{ marginBottom: 8 }}>
            <Sparkles size={13} /> Skill Garden
          </span>
          <h1 className="page-title">Welcome back, {firstName}.</h1>
          <p className="page-subtitle">
            Plants reflect your real retention: practice without AI to keep them
            tall, green, and blooming.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/analytics" className="btn btn-secondary">
            <BarChart3 size={16} /> Forecast &amp; Calibration
          </Link>
        </div>
      </header>

      {/* In-app reminder banner for the most neglected skill */}
      {topReminder && (
        <div
          className={`reminder-banner ${
            topReminder.severity === 'urgent' ? 'urgent' : ''
          }`}
          role="region"
          aria-label="Neglected skill reminder"
          data-testid="reminder-banner"
        >
          <div className="reminder-banner-left">
            <AlertTriangle
              size={20}
              color={
                topReminder.severity === 'urgent'
                  ? 'var(--status-faded)'
                  : 'var(--status-wilting)'
              }
              style={{ flexShrink: 0 }}
            />
            <div>
              <strong style={{ fontSize: '0.94rem' }}>
                {topReminder.skillName} ({topReminder.plantName}) needs water
                {reminders.length > 1 ? ` · +${reminders.length - 1} more` : ''}
              </strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {topReminder.message}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link
              to={`/challenge/${topReminder.skill}`}
              className="btn btn-primary btn-sm"
            >
              <Droplets size={14} /> Practice {topReminder.skillName}
            </Link>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() =>
                handleDismissBanner(topReminder.skill, topReminder.skillName)
              }
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Summary KPI strip */}
      <section className="kpi-grid" aria-label="Garden summary metrics">
        <div className="kpi-card">
          <div className="kpi-label">Garden Health</div>
          <div className="kpi-value">
            {overview.overallHealth}
            <span style={{ fontSize: '1rem', color: 'var(--text-soft)' }}>%</span>
          </div>
          <div className="kpi-note">
            Avg decay risk: {overview.overallDecay}%
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Plants</div>
          <div className="kpi-value">
            {overview.practicedCount}
            <span style={{ fontSize: '1rem', color: 'var(--text-soft)' }}>
              / {overview.selectedCount}
            </span>
          </div>
          <div className="kpi-note">Tracked skills with at least 1 drill</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Needs Practice</div>
          <div
            className="kpi-value"
            style={{
              color:
                overview.needingAttentionCount > 0
                  ? 'var(--status-wilting)'
                  : 'var(--status-thriving)',
            }}
          >
            {overview.needingAttentionCount}
          </div>
          <div className="kpi-note">
            Alert after {overview.neglectDaysThreshold} idle days
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Sessions</div>
          <div className="kpi-value">{overview.totalAttempts}</div>
          <div className="kpi-note">Completed without pasting</div>
        </div>
      </section>

      {/* Living Skill Garden Grid */}
      <section aria-label="Your planted JavaScript skills">
        <div className="garden-section-header">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: '1.5rem' }}>Your Garden Beds</h2>
            {categoryTabs.length > 2 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="tablist" aria-label="Filter skills by category">
                {categoryTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={categoryFilter === tab.id}
                    className={`btn btn-sm ${
                      categoryFilter === tab.id ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => setCategoryFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link
            to="/settings"
            style={{
              fontSize: '0.88rem',
              color: 'var(--primary)',
              fontWeight: 600,
            }}
          >
            Edit tracked skills →
          </Link>
        </div>

        <div className="garden-grid">
          {filteredSkills.map((skill) => {
            const color = statusColor(skill.status, theme);
            return (
              <article
                key={skill.skill}
                className={`plant-card status-${skill.status}`}
                data-testid={`plant-card-${skill.skill}`}
              >
                <div className="plant-stage">
                  <PlantIllustration
                    skill={skill.skill}
                    healthScore={skill.healthScore}
                    status={skill.status}
                    size={122}
                  />
                </div>

                <div className="plant-info">
                  <div className="plant-header">
                    <div>
                      <h3 style={{ fontSize: '1.35rem' }}>
                        {skill.meta.name}
                      </h3>
                      <div className="plant-latin">
                        {skill.meta.plantName} · {skill.meta.latinName}
                      </div>
                    </div>
                    <span className={`pill pill-${skill.status}`}>
                      {skill.statusLabel}
                    </span>
                  </div>

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.8rem',
                        marginBottom: 5,
                      }}
                    >
                      <span style={{ color: 'var(--text-muted)' }}>
                        Retention Health
                      </span>
                      <span className="mono" style={{ fontWeight: 600 }}>
                        {skill.healthScore}%{' '}
                        <span style={{ color: 'var(--text-soft)' }}>
                          (decay {skill.decayScore})
                        </span>
                      </span>
                    </div>
                    <div
                      className="meter-track"
                      role="progressbar"
                      aria-valuenow={skill.healthScore}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${skill.meta.name} retention health`}
                    >
                      <div
                        className="meter-fill"
                        style={{
                          width: `${Math.max(skill.healthScore, 3)}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                  </div>

                  <div className="plant-metrics-row">
                    <div className="mini-stat">
                      <div className="mini-stat-label">Best</div>
                      <div className="mini-stat-val">
                        {skill.practiced ? `${skill.personalBest}%` : '—'}
                      </div>
                    </div>
                    <div className="mini-stat">
                      <div className="mini-stat-label">Latest</div>
                      <div className="mini-stat-val">
                        {skill.practiced ? `${skill.latestScore}%` : '—'}
                      </div>
                    </div>
                    <div className="mini-stat">
                      <div className="mini-stat-label">Last Run</div>
                      <div className="mini-stat-val" style={{ fontSize: '0.78rem' }}>
                        {formatRelativeDays(skill.daysSinceLastPractice)}
                      </div>
                    </div>
                  </div>

                  <div className="plant-forecast-line">
                    <Clock size={14} style={{ flexShrink: 0 }} />
                    <span>
                      {skill.practiced ? (
                        <>
                          <strong>Est:</strong>{' '}
                          {skill.forecast.daysUntilThreshold > 0
                            ? `fades below ${skill.forecast.threshold}% in ~${Math.max(
                                1,
                                Math.round(skill.forecast.daysUntilThreshold)
                              )}d`
                            : `below ${skill.forecast.threshold}% — water today`}
                        </>
                      ) : (
                        'Complete one drill to unlock the forgetting estimate.'
                      )}
                    </span>
                  </div>

                  <div className="plant-actions">
                    <Link
                      to={`/challenge/${skill.skill}`}
                      className="btn btn-primary btn-sm"
                    >
                      <Droplets size={14} />{' '}
                      {skill.practiced ? 'Water Now' : 'Plant Seed'}
                    </Link>
                    <Link
                      to={`/skills/${skill.skill}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Details <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {otherSkills.length > 0 && (
        <section style={{ marginTop: 30 }}>
          <div className="card">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.1rem' }}>Other available skills</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Not currently tracked:{' '}
                  {otherSkills.map((s) => s.meta.name).join(', ')}. Add them in
                  Settings whenever you’re ready.
                </p>
              </div>
              <Link to="/settings" className="btn btn-secondary btn-sm">
                Manage skills
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
