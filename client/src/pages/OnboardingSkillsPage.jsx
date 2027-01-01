import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Check } from 'lucide-react';
import { api } from '../api/client.js';
import { LoadingState } from '../components/LoadingState.jsx';
import { PlantIllustration } from '../components/PlantIllustration.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { SKILL_PRESETS } from '../utils/format.js';

export function OnboardingSkillsPage() {
  const { user, updateSkills } = useAuth();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(
    user?.selectedSkills?.length
      ? user.selectedSkills
      : ['loops', 'arrays', 'objects', 'async', 'hashmaps', 'sql']
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getCatalog()
      .then((data) => {
        setCatalog(data.skills || []);
        setCategories(data.categories || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const toggleSkill = (id) => {
    setError('');
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyPreset = (presetSkills) => {
    setError('');
    const validIds = new Set(catalog.map((s) => s.id));
    setSelected(presetSkills.filter((id) => validIds.has(id)));
  };

  const toggleCategory = (catId) => {
    setError('');
    const catSkills = catalog.filter((s) => s.category === catId).map((s) => s.id);
    const allIn = catSkills.every((id) => selected.includes(id));
    if (allIn) {
      setSelected((prev) => prev.filter((id) => !catSkills.includes(id)));
    } else {
      setSelected((prev) => [...new Set([...prev, ...catSkills])]);
    }
  };

  const handleSave = async () => {
    if (selected.length === 0) {
      setError('Pick at least one skill to plant in your garden.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateSkills(selected);
      navigate('/garden', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Preparing skill catalog…" />;

  const groups =
    categories.length > 0
      ? categories.map((cat) => ({
          ...cat,
          skills: catalog.filter((s) => s.category === cat.id),
        }))
      : [{ id: 'all', name: 'Skills', description: '', skills: catalog }];

  return (
    <div style={{ maxWidth: 960, margin: '20px auto' }}>
      <div style={{ marginBottom: 20 }}>
        <span className="pill pill-thriving" style={{ marginBottom: 10 }}>
          LeetCode &amp; HackerRank Inspired · {catalog.length} Skills
        </span>
        <h1 className="page-title">Build your personal Skill Garden</h1>
        <p className="page-subtitle">
          Choose skills essential for students in any field—from JavaScript
          fundamentals to DSA, SQL, and Big-O complexity. Change anytime in
          Settings.
        </p>
      </div>

      {/* Quick Track Presets */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 20,
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: '0.84rem', color: 'var(--text-soft)', fontWeight: 600 }}>
          Quick tracks:
        </span>
        {SKILL_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset(preset.skills)}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setError('');
            setSelected([]);
          }}
          data-testid="clear-all-skills-btn"
        >
          Clear all
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        {groups.map((group) => {
          const allSelected =
            group.skills.length > 0 &&
            group.skills.every((s) => selected.includes(s.id));
          return (
            <section key={group.id}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div>
                  <h2 style={{ fontSize: '1.3rem' }}>{group.name}</h2>
                  {group.description && (
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                      {group.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => toggleCategory(group.id)}
                >
                  {allSelected ? 'Deselect group' : 'Select group'}
                </button>
              </div>

              <div className="skill-select-grid" role="group" aria-label={group.name}>
                {group.skills.map((skill) => {
                  const isSelected = selected.includes(skill.id);
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      className={`skill-choice ${isSelected ? 'selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => toggleSkill(skill.id)}
                      data-testid={`skill-option-${skill.id}`}
                    >
                      <PlantIllustration
                        skill={skill.id}
                        healthScore={isSelected ? 84 : 50}
                        status={isSelected ? 'thriving' : 'steady'}
                        size={58}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                          {skill.name}
                        </div>
                        <div
                          style={{
                            fontSize: '0.76rem',
                            fontStyle: 'italic',
                            color: 'var(--text-soft)',
                            marginBottom: 3,
                          }}
                        >
                          {skill.plantName}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {skill.tagline}
                        </div>
                      </div>
                      <span className="check-circle" aria-hidden="true">
                        {isSelected && <Check size={14} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          paddingTop: 18,
          borderTop: '1px solid var(--border)',
        }}
      >
        <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
          <strong>{selected.length}</strong> of {catalog.length} skills selected
        </p>
        <button
          type="button"
          className="btn btn-primary btn-lg"
          disabled={saving}
          onClick={handleSave}
        >
          {saving ? 'Planting garden…' : 'Enter Skill Garden'}
          {!saving && <ArrowRight size={18} />}
        </button>
      </div>
    </div>
  );
}
