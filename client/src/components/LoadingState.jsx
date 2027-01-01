export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="loading-wrap" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p style={{ fontSize: '0.92rem' }}>{label}</p>
    </div>
  );
}
