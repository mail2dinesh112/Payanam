export default function Header({
  eyebrow,
  title,
  subtitle,
  actions,
  children,
}) {
  return (
    <header className={`hero mb-6 ${children ? 'hero-split' : ''}`}>
      <div>
        {eyebrow && (
          <div className="mb-3.5 inline-flex items-center gap-2 text-[13.5px] text-ink-2">
            <span className="grid h-[30px] w-[30px] place-items-center rounded-[9px] bg-tint text-[16px] text-primary">
              <i className="ti ti-sun" />
            </span>
            {eyebrow}
          </div>
        )}

        <h1 className="text-[26px] font-bold leading-[1.12] tracking-[-0.035em] sm:text-[32px]">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-3 max-w-xl text-sm text-ink-2">{subtitle}</p>
        )}

        {actions && (
          <div className="mt-5 flex flex-wrap gap-2.5">{actions}</div>
        )}
      </div>

      {children}
    </header>
  );
}
