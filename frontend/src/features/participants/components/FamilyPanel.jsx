import { useState } from 'react';

import Button from '../../../components/common/Button';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import Input from '../../../components/common/Input';
import Loader from '../../../components/common/Loader';
import Modal from '../../../components/common/Modal';
import FamilyCard from './FamilyCard';
import FamilyForm from './FamilyForm';
import ParticipantForm from './ParticipantForm';

export default function FamilyPanel({
  families,
  masterFamilies,
  loading,
  error,
  addFamily,
  removeFamily,
  updateFamily,
  addMember,
  updateMember,
  removeMember,
}) {
  const [dialog, setDialog] = useState(null);
  const [selectedFamily, setSelectedFamily] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [familyName, setFamilyName] = useState('');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const closeDialog = () => {
    setDialog(null);
    setFormError(null);
    setSelectedFamily(null);
    setSelectedMember(null);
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

  const runConfirm = async (action) => {
    setBusy(true);

    try {
      await action();
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  };

  const alreadyAdded = new Set(
    families.map((item) => item.family.id),
  );

  const availableFamilies = masterFamilies.filter(
    (family) =>
      !alreadyAdded.has(family.id) &&
      family.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const openEditFamily = (family) => {
    setSelectedFamily(family);
    setFamilyName(family.family.name);
    setDialog('editFamily');
  };

  const openAddMember = (family) => {
    setSelectedFamily(family);
    setSelectedMember(null);
    setDialog('member');
  };

  const openEditMember = (family, member) => {
    setSelectedFamily(family);
    setSelectedMember(member);
    setDialog('member');
  };

  const removeMemberFromTrip = async () => {
    await runConfirm(() =>
      removeMember(confirm.family.family.id, confirm.member.id),
    );
  };

  const removeFamilyFromTrip = async () => {
    await runConfirm(() => removeFamily(confirm.family.family.id));
  };

  return (
    <section className="mb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink">Families</h2>
          <p className="text-sm text-ink-2">
            Saved families are reusable across every Family trip.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setDialog('saved')}>
            <i className="ti ti-bookmark" /> Add saved family
          </Button>
          <Button onClick={() => setDialog('new')}>
            <i className="ti ti-plus" /> New family
          </Button>
        </div>
      </div>

      {loading ? (
        <Loader label="Loading families…" />
      ) : error ? (
        <EmptyState title="Couldn't load families" description={error} />
      ) : families.length === 0 ? (
        <EmptyState
          title="No families in this trip"
          description="Add a saved family or create a new one with its members."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {families.map((family) => (
            <FamilyCard
              key={family.id}
              family={family}
              onEditFamily={openEditFamily}
              onRemoveFamily={(item) => setConfirm({ kind: 'family', family: item })}
              onAddMember={openAddMember}
              onEditMember={openEditMember}
              onRemoveMember={(item, member) =>
                setConfirm({ kind: 'member', family: item, member })
              }
            />
          ))}
        </div>
      )}

      {/* Add a saved family */}
      <Modal
        open={dialog === 'saved'}
        onClose={closeDialog}
        title="Add a saved family"
      >
        <Input
          label="Search saved families"
          name="savedFamilySearch"
          placeholder="Search by family name…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {formError && (
          <p className="mt-3 rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
            {formError}
          </p>
        )}

        <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
          {availableFamilies.length === 0 && (
            <p className="py-6 text-center text-sm text-ink-3">
              No saved families available.
            </p>
          )}

          {availableFamilies.map((family) => (
            <div
              key={family.id}
              className="surface flex items-center justify-between gap-3 rounded-xl p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{family.name}</p>
                <p className="text-xs text-ink-3">
                  {family.members?.length ?? 0} saved members
                </p>
              </div>
              <Button
                className="px-3 py-1.5"
                disabled={busy}
                onClick={() =>
                  run(() => addFamily({ family_id: family.id }))
                }
              >
                Add
              </Button>
            </div>
          ))}
        </div>
      </Modal>

      {/* Create a new family */}
      <Modal
        open={dialog === 'new'}
        onClose={closeDialog}
        title="Create a new family"
        size="lg"
      >
        <FamilyForm
          busy={busy}
          error={formError}
          onCancel={closeDialog}
          onSubmit={(values) => run(() => addFamily(values))}
        />
      </Modal>

      {/* Edit family name */}
      <Modal
        open={dialog === 'editFamily'}
        onClose={closeDialog}
        title="Edit family name"
        size="sm"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            run(() =>
              updateFamily(selectedFamily.family.id, { name: familyName }),
            );
          }}
          className="space-y-4"
        >
          <Input
            label="Family name"
            name="editFamilyName"
            required
            value={familyName}
            onChange={(event) => setFamilyName(event.target.value)}
          />

          {formError && (
            <p className="rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
              {formError}
            </p>
          )}

          <div className="flex gap-3">
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save changes'}
            </Button>
            <Button variant="secondary" onClick={closeDialog} disabled={busy}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add or edit a member */}
      <Modal
        open={dialog === 'member'}
        onClose={closeDialog}
        title={selectedMember ? 'Edit member' : 'Add member'}
      >
        <ParticipantForm
          initialValues={
            selectedMember
              ? {
                  name: selectedMember.name ?? '',
                  age: selectedMember.age ?? '',
                  phone: selectedMember.phone ?? '',
                }
              : undefined
          }
          kind="member"
          busy={busy}
          error={formError}
          submitLabel={selectedMember ? 'Save changes' : 'Add member'}
          onCancel={closeDialog}
          onSubmit={(values) =>
            run(() =>
              selectedMember
                ? updateMember(
                    selectedFamily.family.id,
                    selectedMember.id,
                    values,
                  )
                : addMember(selectedFamily.family.id, values),
            )
          }
        />
      </Modal>

      {/* Removal confirmations */}
      <ConfirmDialog
        open={confirm?.kind === 'family'}
        title="Remove family from this trip?"
        message="The family and its saved members will remain in your master list. Only this trip's association is removed."
        confirmLabel="Remove from trip"
        danger
        loading={busy}
        onCancel={() => setConfirm(null)}
        onConfirm={removeFamilyFromTrip}
      />

      <ConfirmDialog
        open={confirm?.kind === 'member'}
        title="Remove member from this trip?"
        message={`${confirm?.member?.name ?? 'This member'} will stay in the saved family record. Only the trip association is removed.`}
        confirmLabel="Remove from trip"
        danger
        loading={busy}
        onCancel={() => setConfirm(null)}
        onConfirm={removeMemberFromTrip}
      />
    </section>
  );
}
