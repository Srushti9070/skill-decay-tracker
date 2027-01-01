import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Sprout } from 'lucide-react';
import { PlantIllustration } from '../components/PlantIllustration.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'signup' || paramMode === 'login') {
      setMode(paramMode);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      navigate(user.onboardingCompleted ? '/garden' : '/onboarding', {
        replace: true,
      });
    }
  }, [user, navigate]);

  const switchMode = (next) => {
    setMode(next);
    setFieldErrors({});
    setServerError('');
    setSearchParams({ mode: next });
  };

  const validate = () => {
    const errs = {};
    if (mode === 'signup') {
      if (name.trim().length < 2) {
        errs.name = 'Please enter your name (at least 2 characters).';
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (mode === 'signup') {
      if (password.length < 8) {
        errs.password = 'Password must be at least 8 characters.';
      } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        errs.password = 'Include at least one letter and one number.';
      }
    } else if (!password) {
      errs.password = 'Please enter your password.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await register({ name: name.trim(), email: email.trim(), password });
        navigate('/onboarding', { replace: true });
      } else {
        const loggedUser = await login({ email: email.trim(), password });
        navigate(loggedUser.onboardingCompleted ? '/garden' : '/onboarding', {
          replace: true,
        });
      }
    } catch (err) {
      setServerError(err.message || 'Authentication failed. Please try again.');
      if (Array.isArray(err.details)) {
        const nextFieldErrors = {};
        for (const item of err.details) {
          if (item.field) nextFieldErrors[item.field] = item.message;
        }
        if (Object.keys(nextFieldErrors).length > 0) {
          setFieldErrors((prev) => ({ ...prev, ...nextFieldErrors }));
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <aside className="auth-aside">
        <div>
          <span className="pill pill-thriving" style={{ marginBottom: 14 }}>
            <Sprout size={14} /> No-AI JavaScript Practice
          </span>
          <h1 style={{ fontSize: '2rem', marginBottom: 12 }}>
            Keep your mental compiler warm.
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Every challenge is graded on the server with pasting disabled so you
            know what you genuinely remember—not what autocomplete remembers for
            you.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'flex-end',
            padding: '12px 0',
          }}
        >
          <PlantIllustration skill="loops" healthScore={88} status="thriving" size={88} />
          <PlantIllustration skill="objects" healthScore={42} status="wilting" size={88} />
          <PlantIllustration skill="async" healthScore={82} status="thriving" size={88} />
        </div>

        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontSize: '0.88rem',
            color: 'var(--text-muted)',
          }}
        >
          <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <CheckCircle2 size={16} color="var(--primary)" /> Track loops,
            arrays, objects &amp; async
          </li>
          <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <CheckCircle2 size={16} color="var(--primary)" /> Passwords hashed
            with bcrypt &amp; JWT cookies
          </li>
          <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <CheckCircle2 size={16} color="var(--primary)" /> Personalized decay
            alerts &amp; forecasts
          </li>
        </ul>
      </aside>

      <section className="card-elevated">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            Create account
          </button>
        </div>

        <h2 style={{ fontSize: '1.6rem', marginBottom: 6 }}>
          {mode === 'signup' ? 'Start your Skill Garden' : 'Welcome back'}
        </h2>
        <p
          style={{
            fontSize: '0.9rem',
            color: 'var(--text-muted)',
            marginBottom: 20,
          }}
        >
          {mode === 'signup'
            ? 'Create an account to choose your JavaScript skills and begin tracking decay.'
            : 'Log in to check which skills need watering today.'}
        </p>

        {serverError && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Maya Lin"
                className={`input ${fieldErrors.name ? 'has-error' : ''}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'auth-name-err' : undefined}
              />
              {fieldErrors.name && (
                <span id="auth-name-err" className="field-error" role="alert">
                  {fieldErrors.name}
                </span>
              )}
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={`input ${fieldErrors.email ? 'has-error' : ''}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'auth-email-err' : undefined}
            />
            {fieldErrors.email && (
              <span id="auth-email-err" className="field-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              placeholder={
                mode === 'signup'
                  ? 'At least 8 chars, letter + number'
                  : 'Enter your password'
              }
              className={`input ${fieldErrors.password ? 'has-error' : ''}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'auth-password-err' : undefined
              }
            />
            {fieldErrors.password && (
              <span id="auth-password-err" className="field-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={submitting}
            style={{ width: '100%', marginTop: 6 }}
          >
            {submitting
              ? mode === 'signup'
                ? 'Creating account…'
                : 'Logging in…'
              : mode === 'signup'
                ? 'Create account & pick skills'
                : 'Log in to Garden'}
            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>
      </section>
    </div>
  );
}
