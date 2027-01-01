import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client.js';
import { CodeBlock } from '../components/CodeBlock.jsx';
import { PlantIllustration } from '../components/PlantIllustration.jsx';
import { useToast } from '../components/Toast.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  CONFIDENCE_OPTIONS,
  SKILL_NAME_MAP,
  confidenceGapLabel,
} from '../utils/format.js';

export function ChallengePage() {
  const { skill } = useParams();
  const navigate = useNavigate();
  const { refreshReminders } = useAuth();
  const { showToast } = useToast();

  // Stage: 'confidence' | 'active' | 'submitting' | 'results'
  const [stage, setStage] = useState('confidence');
  const [confidenceRating, setConfidenceRating] = useState(3);
  const [session, setSession] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answersMap, setAnswersMap] = useState({});
  const [timeLeft, setTimeLeft] = useState(60);
  const [pasteWarning, setPasteWarning] = useState('');
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);

  const questionStartRef = useRef(Date.now());
  const autoAdvanceLockRef = useRef(false);

  const validSkill = Object.keys(SKILL_NAME_MAP).includes(skill);
  const skillTitle = SKILL_NAME_MAP[skill] || skill;

  const submitAll = useCallback(
    async (finalMap) => {
      if (!session) return;
      setStage('submitting');
      setError('');
      try {
        const payload = session.questions.map((q) => {
          const rec = finalMap[q.id];
          return {
            questionId: q.id,
            answer: rec?.answer ?? '',
            timeSpentSec: rec?.timeSpentSec ?? q.timeLimitSec,
            timedOut: Boolean(rec?.timedOut),
          };
        });
        const data = await api.submitChallenge(session.id, payload);
        setSession(data.session);
        setStage('results');
        await refreshReminders();
      } catch (err) {
        setError(err.message);
        setStage('active');
      }
    },
    [session, refreshReminders]
  );

  const advanceQuestion = useCallback(
    (timedOut = false) => {
      if (!session || autoAdvanceLockRef.current) return;
      autoAdvanceLockRef.current = true;

      const currentQ = session.questions[currentIdx];
      const elapsedSec = Math.min(
        currentQ.timeLimitSec,
        Math.max(0.5, (Date.now() - questionStartRef.current) / 1000)
      );

      const updatedMap = {
        ...answersMap,
        [currentQ.id]: {
          answer: answersMap[currentQ.id]?.answer ?? '',
          timeSpentSec: timedOut ? currentQ.timeLimitSec : Math.round(elapsedSec * 10) / 10,
          timedOut,
        },
      };
      setAnswersMap(updatedMap);
      setPasteWarning('');

      if (currentIdx + 1 >= session.questions.length) {
        submitAll(updatedMap);
      } else {
        const nextIdx = currentIdx + 1;
        setCurrentIdx(nextIdx);
        setTimeLeft(session.questions[nextIdx].timeLimitSec);
        questionStartRef.current = Date.now();
        window.setTimeout(() => {
          autoAdvanceLockRef.current = false;
        }, 120);
      }
    },
    [session, currentIdx, answersMap, submitAll]
  );

  useEffect(() => {
    if (stage !== 'active' || !session) return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stage, session, currentIdx]);

  useEffect(() => {
    if (stage === 'active' && session && timeLeft === 0) {
      advanceQuestion(true);
    }
  }, [stage, session, timeLeft, advanceQuestion]);

  if (!validSkill) {
    return (
      <div className="challenge-shell">
        <div className="alert alert-error" role="alert">
          Unknown skill &ldquo;{skill}&rdquo;.
        </div>
        <Link to="/garden" className="btn btn-secondary" style={{ marginTop: 14 }}>
          Back to Garden
        </Link>
      </div>
    );
  }

  const handleStart = async () => {
    setStarting(true);
    setError('');
    try {
      const data = await api.startChallenge({ skill, confidenceRating });
      setSession(data.session);
      setCurrentIdx(0);
      setAnswersMap({});
      setTimeLeft(data.session.questions[0].timeLimitSec);
      questionStartRef.current = Date.now();
      autoAdvanceLockRef.current = false;
      setStage('active');
    } catch (err) {
      setError(err.message);
    } finally {
      setStarting(false);
    }
  };

  const blockPasteAction = (e) => {
    e.preventDefault();
    const msg = 'Pasting is disabled so you practice without AI or external snippets.';
    setPasteWarning(msg);
    showToast(msg, 'warning', 2800);
  };

  const handleKeyDownNoPaste = (e) => {
    const isPasteCombo =
      ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') ||
      (e.shiftKey && e.key === 'Insert');
    if (isPasteCombo) {
      blockPasteAction(e);
    }
  };

  const currentQuestion = session?.questions?.[currentIdx];
  const currentAnswer = currentQuestion
    ? answersMap[currentQuestion.id]?.answer ?? ''
    : '';

  const setCurrentAnswer = (val) => {
    if (!currentQuestion) return;
    setAnswersMap((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...(prev[currentQuestion.id] || {}),
        answer: val,
      },
    }));
  };

  // ===================== STAGE 1: CONFIDENCE RATING =====================
  if (stage === 'confidence') {
    const selectedOpt = CONFIDENCE_OPTIONS.find((o) => o.value === confidenceRating);
    return (
      <div className="challenge-shell">
        <Link to="/garden" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
          <ArrowLeft size={15} /> Back to Skill Garden
        </Link>

        <section className="card-elevated">
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <PlantIllustration skill={skill} healthScore={72} status="steady" size={88} />
            <div>
              <span className="pill pill-neutral" style={{ marginBottom: 8 }}>
                <Sparkles size={13} /> Confidence vs Reality
              </span>
              <h1 className="page-title" style={{ fontSize: '2rem' }}>
                {skillTitle} Challenge
              </h1>
              <p className="page-subtitle">
                4 timed questions · mix of multiple-choice &amp; predict the
                output · pasting disabled.
              </p>
            </div>
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '22px 0' }} />

          <h2 style={{ fontSize: '1.25rem', marginBottom: 6 }}>
            Before we start: how confident do you feel in {skillTitle} right now?
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            We’ll compare your gut feeling against your actual server-graded score
            afterwards.
          </p>

          <div
            className="confidence-scale"
            role="radiogroup"
            aria-label="Confidence rating from 1 to 5"
          >
            {CONFIDENCE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={confidenceRating === opt.value}
                className={`confidence-btn ${
                  confidenceRating === opt.value ? 'active' : ''
                }`}
                onClick={() => setConfidenceRating(opt.value)}
                data-testid={`confidence-${opt.value}`}
              >
                <span className="confidence-num">{opt.value}</span>
                <span className="confidence-word">{opt.label}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-soft)' }}>
                  {opt.percent}%
                </span>
              </button>
            ))}
          </div>

          {error && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Selected: <strong>{selectedOpt?.label}</strong> ({selectedOpt?.percent}%
              expected)
            </p>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleStart}
              disabled={starting}
              data-testid="start-challenge-btn"
            >
              {starting ? 'Starting…' : 'Begin Timed Challenge'}
              {!starting && <ArrowRight size={17} />}
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ===================== STAGE 2: ACTIVE QUESTION =====================
  if (stage === 'active' || stage === 'submitting') {
    const progressPct = Math.round(
      ((currentIdx + 1) / session.questions.length) * 100
    );
    const timePct = Math.max(
      0,
      Math.min(100, (timeLeft / currentQuestion.timeLimitSec) * 100)
    );
    const isLowTime = timeLeft <= 10;

    return (
      <div className="challenge-shell">
        <div className="challenge-topbar">
          <div>
            <span className="pill pill-neutral">
              {skillTitle} · Question {currentIdx + 1} of{' '}
              {session.questions.length}
            </span>
          </div>
          <div
            className={`timer-pill ${isLowTime ? 'low' : ''}`}
            role="timer"
            aria-live="off"
            aria-label={`${timeLeft} seconds remaining`}
            data-testid="challenge-timer"
          >
            <Clock size={16} />
            {timeLeft}s
          </div>
        </div>

        <div className="meter-track" style={{ marginBottom: 18 }}>
          <div
            className="meter-fill"
            style={{
              width: `${timePct}%`,
              backgroundColor: isLowTime
                ? 'var(--status-faded)'
                : 'var(--primary)',
              transition: 'width 0.9s linear',
            }}
          />
        </div>

        <section className="card-elevated">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 8,
            }}
          >
            <span className="pill pill-neutral">
              {currentQuestion.type === 'mcq'
                ? 'Multiple Choice'
                : 'Predict the Output'}
            </span>
            <span
              className="pill pill-neutral"
              style={{ textTransform: 'capitalize' }}
            >
              {currentQuestion.difficulty}
            </span>
          </div>

          <h1 style={{ fontSize: '1.55rem', marginBottom: 8 }}>
            {currentQuestion.title}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem' }}>
            {currentQuestion.prompt}
          </p>

          <CodeBlock
            code={currentQuestion.code}
            language={currentQuestion.language || 'javascript'}
            label={`${skill}-q${currentIdx + 1}.${currentQuestion.language === 'sql' ? 'sql' : 'js'}`}
            blockCopy
          />

          {error && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {currentQuestion.type === 'mcq' ? (
            <div
              className="mcq-options"
              role="radiogroup"
              aria-label="Answer options"
            >
              {currentQuestion.options.map((option, idx) => {
                const isSelected = currentAnswer === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`mcq-option ${isSelected ? 'selected' : ''}`}
                    onClick={() => setCurrentAnswer(idx)}
                    data-testid={`mcq-option-${idx}`}
                  >
                    <span className="mcq-key">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="output-input-wrap">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <label
                  htmlFor="predict-output-input"
                  style={{ fontWeight: 600, fontSize: '0.9rem' }}
                >
                  Exact console output
                </label>
                <span className="pill pill-neutral" style={{ fontSize: '0.73rem' }}>
                  <ShieldAlert size={12} /> Pasting blocked
                </span>
              </div>
              <textarea
                id="predict-output-input"
                className="output-textarea"
                placeholder="Type what gets logged (e.g. 3 3 3)"
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                onPaste={blockPasteAction}
                onDrop={blockPasteAction}
                onKeyDown={handleKeyDownNoPaste}
                onContextMenu={(e) => e.preventDefault()}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                data-testid="predict-output-input"
              />
              {pasteWarning && (
                <div
                  className="alert alert-warning"
                  role="alert"
                  style={{ marginTop: 10 }}
                  data-testid="paste-warning"
                >
                  <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                  <span>{pasteWarning}</span>
                </div>
              )}
            </div>
          )}

          <div
            style={{
              marginTop: 22,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: '0.84rem', color: 'var(--text-soft)' }}>
              Progress: {progressPct}% · Speed adds up to +30 bonus pts
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={stage === 'submitting'}
              onClick={() => advanceQuestion(false)}
              data-testid="next-question-btn"
            >
              {stage === 'submitting'
                ? 'Grading on server…'
                : currentIdx + 1 >= session.questions.length
                  ? 'Submit & Grade'
                  : 'Next Question'}
              <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ===================== STAGE 3: RESULTS & CONFIDENCE VS REALITY =====================
  const gap = session.confidenceGap;
  return (
    <div className="challenge-shell">
      <section className="card-elevated" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <PlantIllustration
            skill={skill}
            healthScore={session.score}
            status={
              session.score >= 75
                ? 'thriving'
                : session.score >= 50
                  ? 'steady'
                  : session.score >= 25
                    ? 'wilting'
                    : 'faded'
            }
            size={104}
          />
          <div>
            <span className="pill pill-thriving" style={{ marginBottom: 8 }}>
              Server-graded complete
            </span>
            <h1 className="page-title" style={{ fontSize: '2.1rem' }}>
              {skillTitle} watered · {session.score}%
            </h1>
            <p className="page-subtitle">
              {session.correctCount} of {session.questionsCount} correct (
              {session.accuracy}% accuracy) · avg {session.avgTimeSec}s per
              question
            </p>
          </div>
        </div>

        <div className="cvr-compare">
          <div className="kpi-card">
            <div className="kpi-label">Your Confidence</div>
            <div className="kpi-value">{session.confidencePercent}%</div>
            <div className="kpi-note">
              Rated {session.confidenceRating}/5 before starting
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Actual Score</div>
            <div className="kpi-value">{session.score}%</div>
            <div className="kpi-note">Correctness (70) + Speed (30)</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Reality Gap</div>
            <div
              className="kpi-value"
              style={{
                color:
                  gap <= -10
                    ? 'var(--status-faded)'
                    : gap >= 10
                      ? 'var(--status-thriving)'
                      : 'var(--primary)',
              }}
            >
              {gap > 0 ? '+' : ''}
              {gap}%
            </div>
            <div className="kpi-note">{confidenceGapLabel(gap)}</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link to="/garden" className="btn btn-primary">
            Return to Skill Garden
          </Link>
          <Link to={`/skills/${skill}`} className="btn btn-secondary">
            View History &amp; Forecast
          </Link>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate(0)}
          >
            Practice Again
          </button>
        </div>
      </section>

      <h2 style={{ fontSize: '1.35rem', marginBottom: 12 }}>Question Breakdown</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {(session.results || []).map((item, idx) => (
          <article
            key={item.questionId || idx}
            className={`review-item ${item.isCorrect ? 'correct' : 'incorrect'}`}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8,
                marginBottom: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {item.isCorrect ? (
                  <CheckCircle2 size={18} color="var(--status-thriving)" />
                ) : (
                  <XCircle size={18} color="var(--status-faded)" />
                )}
                <strong>
                  Q{idx + 1}. {item.title}
                </strong>
              </div>
              <span className="pill pill-neutral mono">
                {item.score}/100 pts · {item.timeSpentSec}s
              </span>
            </div>

            <CodeBlock
              code={item.code}
              language={item.language || 'javascript'}
              height={Math.min(200, Math.max(88, item.code.split('\n').length * 21 + 22))}
              label={`review-q${idx + 1}.${item.language === 'sql' ? 'sql' : 'js'}`}
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 10,
                marginBottom: 10,
                fontSize: '0.88rem',
              }}
            >
              <div className="mini-stat">
                <div className="mini-stat-label">Your answer</div>
                <div className="mini-stat-val">{item.submittedDisplay}</div>
              </div>
              <div className="mini-stat">
                <div className="mini-stat-label">Correct answer</div>
                <div className="mini-stat-val">{item.expectedDisplay}</div>
              </div>
            </div>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {item.explanation}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
