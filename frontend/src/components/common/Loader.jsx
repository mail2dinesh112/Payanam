export default function Loader({ label = 'Loading…' }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 py-12 text-muted"
    >
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-mint-light border-t-primary" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
