export default function Input({
  label,
  name,
  error,
  required = false,
  as = 'input',
  options = [],
  className = '',
  ...props
}) {
  const controlClass = `form-control ${error ? 'has-error' : ''} ${className}`.trim();

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={name} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea id={name} name={name} className={controlClass} {...props} />
      ) : as === 'select' ? (
        <select id={name} name={name} className={controlClass} {...props}>
          {options.map((opt) =>
            typeof opt === 'string' ? (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ) : (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            )
          )}
        </select>
      ) : (
        <input id={name} name={name} className={controlClass} {...props} />
      )}

      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
