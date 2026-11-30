export default function Input({
  label,
  error,
  id,
  className = '',
  required = false,
  ...props
}) {
  const inputId = id ?? props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {label}
          {required && <span className="ml-1 text-[#C0392B]">*</span>}
        </label>
      )}

      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`field ${error ? 'border-[#C0392B]' : ''} ${className}`}
        {...props}
      />

      {error && <p className="text-xs text-[#C0392B]">{error}</p>}
    </div>
  );
}
