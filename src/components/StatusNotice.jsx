export default function StatusNotice({
  variant = 'info',
  title,
  message,
  actionLabel,
  onAction,
}) {
  return (
    <section
      className={`state-card state-card--${variant}`}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
    >
      {title && <h2>{title}</h2>}
      {message && <p>{message}</p>}
      {actionLabel && onAction && (
        <button className="state-card-button" type="button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </section>
  )
}
