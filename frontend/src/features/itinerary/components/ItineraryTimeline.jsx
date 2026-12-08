import { useState } from 'react';

import Button from '../../../components/common/Button';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import Modal from '../../../components/common/Modal';
import DestinationForm from '../../destinations/components/DestinationForm';
import DestinationStop from './DestinationStop';

export default function ItineraryTimeline({
  destinations,
  onAddDestination,
  onUpdateDestination,
  onRemoveDestination,
  onReorderDestinations,
  onAddPlace,
  onUpdatePlace,
  onRemovePlace,
  onReorderPlaces,
}) {
  const [dialog, setDialog] = useState(null);
  const [confirm, setConfirm] = useState(null);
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
    const ids = destinations.map((destination) => destination.id);
    const target = index + direction;

    if (target < 0 || target >= ids.length) return;

    [ids[index], ids[target]] = [ids[target], ids[index]];

    try {
      await onReorderDestinations(ids);
    } catch (err) {
      setError(err.message);
    }
  };

  const removeDestination = async () => {
    setBusy(true);

    try {
      await onRemoveDestination(confirm.id);
      setConfirm(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="row">
        <h3>Your itinerary</h3>
        <Button onClick={() => setDialog({ type: 'new' })}>
          <i className="ti ti-plus" /> Add destination
        </Button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
          {error}
        </p>
      )}

      {destinations.length === 0 ? (
        <EmptyState
          title="No destinations yet"
          description="Add your first stop, then include the sightseeing places you want to visit."
          action={
            <Button onClick={() => setDialog({ type: 'new' })}>
              <i className="ti ti-plus" /> Add destination
            </Button>
          }
        />
      ) : (
        <ol className="space-y-4">
          {destinations.map((destination, index) => (
            <li key={destination.id}>
              <DestinationStop
                destination={destination}
                index={index}
                total={destinations.length}
                onEdit={(item) => setDialog({ type: 'edit', destination: item })}
                onRemove={(item) => setConfirm(item)}
                onMove={move}
                onAddPlace={onAddPlace}
                onUpdatePlace={onUpdatePlace}
                onRemovePlace={onRemovePlace}
                onReorderPlaces={onReorderPlaces}
              />
            </li>
          ))}
        </ol>
      )}

      <Modal
        open={Boolean(dialog)}
        onClose={close}
        title={
          dialog?.type === 'edit' ? 'Edit destination' : 'Add destination'
        }
      >
        <DestinationForm
          initialValues={dialog?.destination}
          submitLabel={
            dialog?.type === 'edit' ? 'Save changes' : 'Add destination'
          }
          loading={busy}
          error={error}
          onCancel={close}
          onSubmit={(values) =>
            run(() =>
              dialog.type === 'edit'
                ? onUpdateDestination(dialog.destination.id, values)
                : onAddDestination(values),
            )
          }
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        title="Remove this destination?"
        message={`"${confirm?.name ?? 'This destination'}" and its sightseeing places will be removed from this trip.`}
        confirmLabel="Remove destination"
        danger
        loading={busy}
        onCancel={() => setConfirm(null)}
        onConfirm={removeDestination}
      />
    </div>
  );
}
