import Button from '../../../components/common/Button';

export default function DestinationItem({
  destination,
  index,
  total,
  onEdit,
  onRemove,
  onMove,
  disabled,
}) {
  return (
    <li className="surface flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-white">
          {index + 1}
        </span>

        <div className="min-w-0">
          <p className="font-semibold text-ink">{destination.name}</p>
          {destination.location && (
            <p className="flex items-center gap-1 text-sm text-ink-2">
              <i className="ti ti-map-pin shrink-0" />
              <span className="truncate">{destination.location}</span>
            </p>
          )}

          {destination.maps_link && (
            <a
              href={destination.maps_link}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <i className="ti ti-external-link" /> Open in Maps
            </a>
          )}
          {destination.description && (
            <p className="mt-1 text-xs text-ink-3">{destination.description}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="ghost"
          className="px-2.5 py-1.5"
          onClick={() => onMove(index, -1)}
          disabled={disabled || index === 0}
          aria-label="Move up"
        >
          <i className="ti ti-arrow-up" />
        </Button>
        <Button
          variant="ghost"
          className="px-2.5 py-1.5"
          onClick={() => onMove(index, 1)}
          disabled={disabled || index === total - 1}
          aria-label="Move down"
        >
          <i className="ti ti-arrow-down" />
        </Button>
        <Button
          variant="secondary"
          className="px-3 py-1.5"
          onClick={() => onEdit(destination)}
          disabled={disabled}
        >
          <i className="ti ti-pencil" /> Edit
        </Button>
        <Button
          variant="danger"
          className="px-3 py-1.5"
          onClick={() => onRemove(destination)}
          disabled={disabled}
        >
          <i className="ti ti-trash" /> Remove
        </Button>
      </div>
    </li>
  );
}
