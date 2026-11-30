import { useState } from 'react';

import Button from '../../../components/common/Button';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

export default function TripActions({
  trip,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  busy = false,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={onEdit} disabled={busy}>
          <i className="ti ti-pencil" /> Edit
        </Button>

        {trip.is_archived ? (
          <Button variant="ghost" onClick={onRestore} disabled={busy}>
            <i className="ti ti-restore" /> Restore
          </Button>
        ) : (
          <Button variant="ghost" onClick={onArchive} disabled={busy}>
            <i className="ti ti-archive" /> Archive
          </Button>
        )}

        <Button
          variant="danger"
          onClick={() => setConfirmDelete(true)}
          disabled={busy}
        >
          <i className="ti ti-trash" /> Delete
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this trip permanently?"
        message={`"${trip.name}" and all of its destinations and related data will be deleted. This cannot be undone from the application.`}
        confirmLabel="Delete permanently"
        danger
        loading={busy}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await onDelete();
          setConfirmDelete(false);
        }}
      />
    </>
  );
}
