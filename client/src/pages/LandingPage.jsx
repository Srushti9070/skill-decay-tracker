import { Link, Navigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Brain,
  ShieldCheck,
  Sprout,
  Timer,
} from 'lucide-react';
import { PlantIllustration } from '../components/PlantIllustration.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function LandingPage() {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return (
      <Navigate
        to={user.onboardingCompleted ? '/garden' : '/onboarding'}
        replace
      />
    );
  }

  return (
    <div>
      <section className="hero">
        <div>
          <span className="hero-eyebrow">
            <Sprout size={15} /> Practice without AI autocomplete
          </span>
          <h1 className="hero-title">
            See which coding skills are <em>quietly fading</em>.
          </h1>
          <p className="hero-copy">
            Skill Decay Tracker turns 12 essential interview skills—JavaScript
            Core, LeetCode DSA, SQL, and Big-O complexity—into a living
            botanical garden. Run timed, paste-free drills and watch every plant
            bloom or wilt as days pass.
          </p>
          <div className="hero-ctas">
            <Link to="/auth?mode=signup" className="btn btn-primary btn-lg">
              Plant your garden <ArrowRight size={18} />
            </Link>
            <Link to="/auth?mode=login" className="btn btn-secondary btn-lg">
              Log in
            </Link>
          </div>
          <p
            style={{
              marginTop: 18,
              fontSize: '0.84rem',
              color: 'var(--text-soft)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <ShieldCheck size={16} color="var(--primary)" /> Server-graded
            challenges · Pasting disabled · No user code executed
          </p>
        </div>

        <div className="hero-showcase" aria-label="Example Skill Garden preview">
          <div className="showcase-tile">
            <PlantIllustration skill="loops" healthScore={92} status="thriving" size={102} />
            <strong style={{ fontSize: '0.92rem' }}>Loops</strong>
            <span className="pill pill-thriving">92% Thriving</span>
          </div>
          <div className="showcase-tile">
            <PlantIllustration skill="trees_graphs" healthScore={68} status="steady" size={102} />
            <strong style={{ fontSize: '0.92rem' }}>Trees &amp; Graphs</strong>
            <span className="pill pill-steady">68% Steady</span>
          </div>
          <div className="showcase-tile">
            <PlantIllustration skill="sql" healthScore={38} status="wilting" size={102} />
            <strong style={{ fontSize: '0.92rem' }}>SQL &amp; Databases</strong>
            <span className="pill pill-wilting">38% Wilting</span>
          </div>
          <div className="showcase-tile">
            <PlantIllustration skill="dp_greedy" healthScore={18} status="faded" size={102} />
            <strong style={{ fontSize: '0.92rem' }}>DP &amp; Greedy</strong>
            <span className="pill pill-faded">18% Faded</span>
          </div>
        </div>
      </section>

      <section className="feature-grid" aria-label="Standout features">
        <article className="card">
          <div className="feature-icon">
            <Sprout size={20} />
          </div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>Skill Garden</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Twelve distinct botanical specimens—from Spiral Fern (Loops) to
            Canopy Oak (Trees &amp; Graphs) and Strata Reed (SQL)—visibly wilt
            when neglected and recover right after a drill.
          </p>
        </article>

        <article className="card">
          <div className="feature-icon">
            <Activity size={20} />
          </div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>
            Forgetting Forecast
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            A transparent exponential estimate projects when each skill may dip
            below 50% retention so you can water the right plant before it
            fades.
          </p>
        </article>

        <article className="card">
          <div className="feature-icon">
            <Brain size={20} />
          </div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8 }}>
            Confidence vs Reality
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Rate how sharp you feel before every timed challenge, then compare
            your gut feeling with your server-verified score to spot blind
            spots.
          </p>
        </article>
      </section>

      <section
        className="card"
        style={{
          marginTop: 24,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            className="feature-icon"
            style={{ margin: 0, flexShrink: 0 }}
          >
            <Timer size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem' }}>
              Ready for a 3-minute mental execution check?
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Multiple-choice and predict-the-output snippets powered by Monaco
              Editor.
            </p>
          </div>
        </div>
        <Link to="/auth?mode=signup" className="btn btn-primary">
          Create free account
        </Link>
      </section>
    </div>
  );
}
