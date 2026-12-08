import { useState } from 'react';

import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import PlaceForm from './PlaceForm';
import PlaceItem from './PlaceItem';

export default function PlaceList({
  destinationId,
  places,
  onAdd,
  onUpdate,
  onRemove,
  onReorder,
}) {
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const close = () => {
    setDialog(null);
    setError(null);
  };

  const run = async (action) => {
    setBusy(true);
    setError(null);

    try {
      await action();
      close();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const move = async (index, direction) => {
    const ids = places.map((place) => place.id);
    const target = index + direction;

    if (target < 0 || target >= ids.length) return;

    [ids[index], ids[target]] = [ids[target], ids[index]];

    try {
      await onReorder(ids);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mt-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-3">
          Sightseeing places ({places.length})
        </p>
        <Button
          variant="ghost"
          className="px-2.5 py-1 text-xs"
          onClick={() => setDialog({ type: 'new' })}
          disabled={busy}
        >
          <i className="ti ti-plus" /> Add place
        </Button>
      </div>

      {error && (
        <p className="mb-2 rounded-xl bg-[#FDECEA] px-3 py-2 text-xs text-[#A33B31]">
          {error}
        </p>
      )}

      {places.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-3 py-3 text-center text-xs text-ink-3">
          No sightseeing places yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {places.map((place, index) => (
            <PlaceItem
              key={place.id}
              place={place}
              index={index}
              total={places.length}
              disabled={busy}
              onEdit={(item) => setDialog({ type: 'edit', place: item })}
              onRemove={(item) =>
                run(() => onRemove(item.id))
              }
              onMove={move}
            />
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(dialog)}
        onClose={close}
        title={dialog?.type === 'edit' ? 'Edit sightseeing place' : 'Add sightseeing place'}
      >
        <PlaceForm
          initialValues={dialog?.place}
          busy={busy}
          error={error}
          submitLabel={
            dialog?.type === 'edit' ? 'Save changes' : 'Add place'
          }
          onCancel={close}
          onSubmit={(values) =>
            run(() =>
              dialog.type === 'edit'
                ? onUpdate(dialog.place.id, values)
                : onAdd(values),
            )
          }
        />
      </Modal>
    </div>
  );
}
