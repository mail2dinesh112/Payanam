export default function Select({
  label,
  error,
  id,
  options = [],
  placeholder,
  className = '',
  required = false,
  ...props
}) {
  const selectId = id ?? props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-semibold text-ink">
          {label}
          {required && <span className="ml-1 text-[#C0392B]">*</span>}
        </label>
      )}

      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        className={`field ${error ? 'border-[#C0392B]' : ''} ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && <p className="text-xs text-[#C0392B]">{error}</p>}
    </div>
  );
}
