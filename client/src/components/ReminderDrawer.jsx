import { useNavigate } from 'react-router-dom';
import { Bell, Clock, Play, X, CheckCheck } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from './Toast.jsx';

export function ReminderDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const { reminders, refreshReminders } = useAuth();
  const { showToast } = useToast();

  if (!open) return null;

  const handleDismiss = async (skill, name) => {
    try {
      await api.dismissReminder(skill);
      await refreshReminders();
      showToast(`Dismissed ${name} reminder for 24 hours.`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSnooze = async (skill, name) => {
    try {
      await api.snoozeReminder(skill, 2);
      await refreshReminders();
      showToast(`Snoozed ${name} reminder for 2 days.`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePractice = (skill) => {
    onClose();
    navigate(`/challenge/${skill}`);
  };

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reminder-drawer-title"
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={20} color="var(--primary)" />
            <h2 id="reminder-drawer-title" style={{ fontSize: '1.35rem' }}>
              Garden Reminders
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close reminders"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Skills that haven’t been watered recently or are dipping below healthy
          retention show up here.
        </p>

        {reminders.length === 0 ? (
          <div
            className="card"
            style={{ textAlign: 'center', padding: '32px 18px' }}
          >
            <CheckCheck
              size={30}
              color="var(--status-thriving)"
              style={{ marginBottom: 8 }}
            />
            <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>
              All caught up
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              None of your tracked skills currently need urgent watering.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {reminders.map((rem) => (
              <div key={rem.id} className="reminder-item">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.98rem' }}>
                      {rem.skillName}
                    </strong>{' '}
                    <span
                      style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}
                    >
                      · {rem.plantName}
                    </span>
                  </div>
                  <span
                    className={`pill ${
                      rem.severity === 'urgent'
                        ? 'pill-faded'
                        : rem.severity === 'warning'
                          ? 'pill-wilting'
                          : 'pill-steady'
                    }`}
                  >
                    {rem.severity === 'urgent'
                      ? 'Needs water'
                      : rem.severity === 'warning'
                        ? 'Wilting'
                        : 'Check in'}
                  </span>
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {rem.message}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handlePractice(rem.skill)}
                  >
                    <Play size={14} /> Practice
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleSnooze(rem.skill, rem.skillName)}
                  >
                    <Clock size={14} /> Snooze 2d
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleDismiss(rem.skill, rem.skillName)}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
