import { useEffect, useState } from 'react';
import { Check, Moon, Save, Sun } from 'lucide-react';
import { api } from '../api/client.js';
import { PlantIllustration } from '../components/PlantIllustration.jsx';
import { useToast } from '../components/Toast.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { SKILL_PRESETS } from '../utils/format.js';

export function SettingsPage() {
  const { user, updateSkills, updatePreferences } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [catalog, setCatalog] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState(user?.selectedSkills || []);
  const [name, setName] = useState(user?.name || '');
  const [remindersEnabled, setRemindersEnabled] = useState(
    user?.reminderPreferences?.enabled ?? true
  );
  const [neglectDays, setNeglectDays] = useState(
    user?.reminderPreferences?.neglectDaysThreshold ?? 5
  );
  const [savingSkills, setSavingSkills] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [skillError, setSkillError] = useState('');

  useEffect(() => {
    api.getCatalog().then((data) => {
      setCatalog(data.skills || []);
      setCategories(data.categories || []);
    });
  }, []);

  const toggleSkill = (id) => {
    setSkillError('');
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyPreset = (presetSkills) => {
    setSkillError('');
    const validIds = new Set(catalog.map((s) => s.id));
    setSelectedSkills(presetSkills.filter((id) => validIds.has(id)));
  };

  const saveSkills = async () => {
    if (selectedSkills.length === 0) {
      setSkillError('Keep at least one skill active.');
      return;
    }
    setSavingSkills(true);
    try {
      await updateSkills(selectedSkills);
      showToast('Tracked skills updated.', 'success');
    } catch (err) {
      setSkillError(err.message);
    } finally {
      setSavingSkills(false);
    }
  };

  const savePrefs = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Name must be at least 2 characters.', 'error');
      return;
    }
    setSavingPrefs(true);
    try {
      await updatePreferences({
        name: name.trim(),
        enabled: remindersEnabled,
        neglectDaysThreshold: Number(neglectDays),
      });
      showToast('Preferences saved.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPrefs(false);
    }
  };

  const groups =
    categories.length > 0
      ? categories.map((cat) => ({
          ...cat,
          skills: catalog.filter((s) => s.category === cat.id),
        }))
      : [{ id: 'all', name: 'All Skills', skills: catalog }];

  return (
    <div style={{ maxWidth: 920, margin: '0 auto' }}>
      <header className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage tracked skills across JS Core, DSA (LeetCode), SQL &amp; Big-O
            (HackerRank), reminder thresholds, and display theme.
          </p>
        </div>
      </header>

      <section className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: 6 }}>Tracked Skills</h2>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          Plants shown in your Skill Garden home screen. Past practice history is
          always kept safely if you toggle a skill off and back on.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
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
        </div>

        {skillError && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 12 }}>
            {skillError}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {groups.map((group) => (
            <div key={group.id}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: 10, color: 'var(--text-muted)' }}>
                {group.name}
              </h3>
              <div className="skill-select-grid">
                {group.skills.map((skill) => {
                  const isSelected = selectedSkills.includes(skill.id);
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      className={`skill-choice ${isSelected ? 'selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => toggleSkill(skill.id)}
                    >
                      <PlantIllustration
                        skill={skill.id}
                        healthScore={isSelected ? 82 : 48}
                        status={isSelected ? 'thriving' : 'steady'}
                        size={52}
                      />
                      <div>
                        <div style={{ fontWeight: 700 }}>{skill.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-soft)' }}>
                          {skill.plantName}
                        </div>
                      </div>
                      <span className="check-circle" aria-hidden="true">
                        {isSelected && <Check size={14} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {selectedSkills.length} of {catalog.length} skills selected
          </span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={saveSkills}
            disabled={savingSkills}
          >
            <Save size={15} /> {savingSkills ? 'Saving…' : 'Save skills'}
          </button>
        </div>
      </section>

      <section className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '1.3rem', marginBottom: 14 }}>
          Profile &amp; Reminders
        </h2>
        <form onSubmit={savePrefs} className="form-stack">
          <div className="field">
            <label htmlFor="settings-name">Display name</label>
            <input
              id="settings-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="settings-email">Email</label>
            <input
              id="settings-email"
              className="input"
              value={user?.email || ''}
              disabled
              style={{ opacity: 0.7 }}
            />
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              fontSize: '0.94rem',
              fontWeight: 500,
            }}
          >
            <input
              type="checkbox"
              checked={remindersEnabled}
              onChange={(e) => setRemindersEnabled(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
            Enable in-app reminders for neglected skills
          </label>

          <div className="field" style={{ maxWidth: 280 }}>
            <label htmlFor="neglect-days">Remind after idle days</label>
            <input
              id="neglect-days"
              type="number"
              min={1}
              max={30}
              className="input"
              value={neglectDays}
              onChange={(e) => setNeglectDays(e.target.value)}
            />
            <span className="field-hint">
              Alerts fire after this many days without practice (1–30).
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingPrefs}
            >
              <Save size={15} /> {savingPrefs ? 'Saving…' : 'Save preferences'}
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>Appearance</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Currently using <strong>{theme === 'dark' ? 'Dark' : 'Light'}</strong>{' '}
              conservatory theme.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            Switch to {theme === 'dark' ? 'light' : 'dark'} mode
          </button>
        </div>
      </section>
    </div>
  );
}
