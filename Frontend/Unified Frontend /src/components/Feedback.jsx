export function LoadingState({ label = 'Loading...' }) {
  return <div className="feedback-state"><span className="spinner" /><span>{label}</span></div>;
}
export function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return <div className="feedback-error" role="alert"><span>{message}</span>{onRetry && <button type="button" onClick={onRetry}>Try again</button>}</div>;
}
export function SuccessMessage({ message }) {
  return message ? <div className="feedback-success" role="status">{message}</div> : null;
}
