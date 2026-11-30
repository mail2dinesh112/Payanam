export default function EmptyState({
  title = 'Nothing here yet',
  description,
  action,
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-tint text-2xl text-primary">
        <i className="ti ti-compass" />
      </span>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {description && (
        <p className="max-w-sm text-sm text-ink-2">{description}</p>
      )}
      {action}
    </div>
  );
}
