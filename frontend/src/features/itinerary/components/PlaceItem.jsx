import Button from '../../../components/common/Button';

export default function PlaceItem({
  place,
  index,
  total,
  onEdit,
  onRemove,
  onMove,
  disabled,
}) {
  return (
    <li className="surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-tint text-xs font-bold text-primary">
          {index + 1}
        </span>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {place.name}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-ink-3">
            {place.location && <span>{place.location}</span>}
            {place.maps_link && (
              <a
                href={place.maps_link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <i className="ti ti-external-link" /> Maps
              </a>
            )}
          </div>
          {place.description && (
            <p className="mt-0.5 truncate text-xs text-ink-3">
              {place.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          className="px-2 py-1"
          onClick={() => onMove(index, -1)}
          disabled={disabled || index === 0}
          aria-label="Move place up"
        >
          <i className="ti ti-arrow-up" />
        </Button>
        <Button
          variant="ghost"
          className="px-2 py-1"
          onClick={() => onMove(index, 1)}
          disabled={disabled || index === total - 1}
          aria-label="Move place down"
        >
          <i className="ti ti-arrow-down" />
        </Button>
        <Button
          variant="secondary"
          className="px-2.5 py-1"
          onClick={() => onEdit(place)}
          disabled={disabled}
        >
          <i className="ti ti-pencil" /> Edit
        </Button>
        <Button
          variant="danger"
          className="px-2.5 py-1"
          onClick={() => onRemove(place)}
          disabled={disabled}
        >
          <i className="ti ti-trash" /> Remove
        </Button>
      </div>
    </li>
  );
}
