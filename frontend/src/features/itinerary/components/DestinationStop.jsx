import Button from '../../../components/common/Button';
import PlaceList from './PlaceList';

export default function DestinationStop({
  destination,
  index,
  total,
  onEdit,
  onRemove,
  onMove,
  onAddPlace,
  onUpdatePlace,
  onRemovePlace,
  onReorderPlaces,
}) {
  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-white">
            {index + 1}
          </span>

          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-ink">
              {destination.name}
            </h3>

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
              <p className="mt-1 text-xs text-ink-3">
                {destination.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            className="px-2 py-1.5"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            aria-label="Move destination up"
          >
            <i className="ti ti-arrow-up" />
          </Button>
          <Button
            variant="ghost"
            className="px-2 py-1.5"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            aria-label="Move destination down"
          >
            <i className="ti ti-arrow-down" />
          </Button>
          <Button
            variant="secondary"
            className="px-2.5 py-1.5"
            onClick={() => onEdit(destination)}
          >
            <i className="ti ti-pencil" /> Edit
          </Button>
          <Button
            variant="danger"
            className="px-2.5 py-1.5"
            onClick={() => onRemove(destination)}
          >
            <i className="ti ti-trash" /> Remove
          </Button>
        </div>
      </div>

      <PlaceList
        destinationId={destination.id}
        places={destination.places ?? []}
        onAdd={(values) => onAddPlace(destination.id, values)}
        onUpdate={(placeId, values) =>
          onUpdatePlace(destination.id, placeId, values)
        }
        onRemove={(placeId) => onRemovePlace(destination.id, placeId)}
        onReorder={(placeIds) =>
          onReorderPlaces(destination.id, placeIds)
        }
      />
    </article>
  );
}
