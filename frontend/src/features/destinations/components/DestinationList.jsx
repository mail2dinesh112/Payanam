import { useState } from 'react';

import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import DestinationForm from './DestinationForm';
import DestinationItem from './DestinationItem';

export default function DestinationList({
  destinations,
  loading,
  error,
  onAdd,
  onUpdate,
  onRemove,
  onReorder,
}) {
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);

  const runAction = async (action) => {
    setBusy(true);
    setFormError(null);

    try {
      await action();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (values) => {
    await runAction(async () => {
      if (editing === 'new') {
        await onAdd(values);
      } else {
        await onUpdate(editing.id, values);
      }

      setEditing(null);
    });
  };

  const handleMove = async (index, direction) => {
    const ids = destinations.map((destination) => destination.id);
    const target = index + direction;

    if (target < 0 || target >= ids.length) return;

    [ids[index], ids[target]] = [ids[target], ids[index]];

    await runAction(() => onReorder(ids));
  };

  return (
    <section className="card p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink">Destinations</h2>
          <p className="text-sm text-muted">
            Plan the stops in the order you will visit them.
          </p>
        </div>

        {editing === null && (
          <Button onClick={() => setEditing('new')} disabled={busy}>
            + Add destination
          </Button>
        )}
      </div>

      {formError && (
        <p className="mb-4 rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#C0392B]">
          {formError}
        </p>
      )}

      {editing !== null && (
        <div className="mb-5">
          <DestinationForm
            initialValues={editing === 'new' ? undefined : editing}
            submitLabel={editing === 'new' ? 'Add destination' : 'Save changes'}
            loading={busy}
            onSubmit={handleSubmit}
            onCancel={() => {
              setEditing(null);
              setFormError(null);
            }}
          />
        </div>
      )}

      {loading ? (
        <Loader label="Loading destinations…" />
      ) : error ? (
        <EmptyState title="Couldn't load destinations" description={error} />
      ) : destinations.length === 0 && editing === null ? (
        <EmptyState
          title="No destinations yet"
          description="Add the first stop of your journey."
          action={
            <Button onClick={() => setEditing('new')} disabled={busy}>
              + Add destination
            </Button>
          }
        />
      ) : (
        <ol className="space-y-3">
          {destinations.map((destination, index) => (
            <DestinationItem
              key={destination.id}
              destination={destination}
              index={index}
              total={destinations.length}
              disabled={busy}
              onEdit={(item) => setEditing(item)}
              onRemove={(item) =>
                runAction(() => onRemove(item.id))
              }
              onMove={handleMove}
            />
          ))}
        </ol>
      )}
    </section>
  );
}
