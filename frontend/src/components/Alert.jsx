const ICONS = { error: '!', warning: '!', info: 'i', success: '✓' };

/** Message banner: error, warning, info or success. */
export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span className="alert-icon" aria-hidden="true">
        {ICONS[type]}
      </span>
      <span>{children}</span>
    </div>
  );
}
