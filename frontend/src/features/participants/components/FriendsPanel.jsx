import { useState } from 'react';

import Button from '../../../components/common/Button';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import Input from '../../../components/common/Input';
import Loader from '../../../components/common/Loader';
import Modal from '../../../components/common/Modal';
import FriendItem from './FriendItem';
import ParticipantForm from './ParticipantForm';

export default function FriendsPanel({
  friends,
  masterFriends,
  loading,
  error,
  addFriend,
  updateFriend,
  removeFriend,
}) {
  const [dialog, setDialog] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const closeDialog = () => {
    setDialog(null);
    setSelected(null);
    setFormError(null);
  };

  const run = async (action) => {
    setBusy(true);
    setFormError(null);

    try {
      await action();
      closeDialog();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const runConfirm = async () => {
    setBusy(true);

    try {
      await removeFriend(confirm.friend.friend.id);
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  };

  const alreadyAdded = new Set(friends.map((item) => item.friend.id));

  const availableFriends = masterFriends.filter(
    (friend) =>
      !alreadyAdded.has(friend.id) &&
      friend.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <section className="mb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink">Friends</h2>
          <p className="text-sm text-ink-2">
            Saved friends can join any future Friends trip.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setDialog('saved')}>
            <i className="ti ti-bookmark" /> Add saved friend
          </Button>
          <Button onClick={() => setDialog('new')}>
            <i className="ti ti-plus" /> New friend
          </Button>
        </div>
      </div>

      {loading ? (
        <Loader label="Loading friends…" />
      ) : error ? (
        <EmptyState title="Couldn't load friends" description={error} />
      ) : friends.length === 0 ? (
        <EmptyState
          title="No friends in this trip"
          description="Add a saved friend or create a new friend record."
        />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {friends.map((link) => (
            <FriendItem
              key={link.id}
              link={link}
              onEdit={(item) => {
                setSelected(item);
                setDialog('edit');
              }}
              onRemove={(item) => setConfirm({ friend: item })}
            />
          ))}
        </ul>
      )}

      {/* Add a saved friend */}
      <Modal
        open={dialog === 'saved'}
        onClose={closeDialog}
        title="Add a saved friend"
      >
        <Input
          label="Search saved friends"
          name="savedFriendSearch"
          placeholder="Search by name…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {formError && (
          <p className="mt-3 rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
            {formError}
          </p>
        )}

        <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
          {availableFriends.length === 0 && (
            <p className="py-6 text-center text-sm text-ink-3">
              No saved friends available.
            </p>
          )}

          {availableFriends.map((friend) => (
            <div
              key={friend.id}
              className="surface flex items-center justify-between gap-3 rounded-xl p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{friend.name}</p>
                <p className="text-xs text-ink-3">
                  {friend.age != null ? `${friend.age} yrs` : 'Age not set'}
                  {friend.phone ? ` · ${friend.phone}` : ''}
                </p>
              </div>
              <Button
                className="px-3 py-1.5"
                disabled={busy}
                onClick={() => run(() => addFriend({ friend_id: friend.id }))}
              >
                Add
              </Button>
            </div>
          ))}
        </div>
      </Modal>

      {/* New / edit friend */}
      <Modal
        open={dialog === 'new' || dialog === 'edit'}
        onClose={closeDialog}
        title={dialog === 'edit' ? 'Edit friend' : 'New friend'}
      >
        <ParticipantForm
          kind="friend"
          busy={busy}
          error={formError}
          initialValues={
            selected
              ? {
                  name: selected.friend.name ?? '',
                  age: selected.friend.age ?? '',
                  phone: selected.friend.phone ?? '',
                }
              : undefined
          }
          submitLabel={dialog === 'edit' ? 'Save changes' : 'Add friend'}
          onCancel={closeDialog}
          onSubmit={(values) =>
            run(() =>
              dialog === 'edit'
                ? updateFriend(selected.friend.id, values)
                : addFriend(values),
            )
          }
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        title="Remove friend from this trip?"
        message={`${confirm?.friend?.friend?.name ?? 'This friend'} will stay in your saved friends list. Only this trip's association is removed.`}
        confirmLabel="Remove from trip"
        danger
        loading={busy}
        onCancel={() => setConfirm(null)}
        onConfirm={runConfirm}
      />
    </section>
  );
}
