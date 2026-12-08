import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import EmptyState from '../../../components/common/EmptyState';
import Header from '../../../components/layout/Header';
import Loader from '../../../components/common/Loader';
import PageContainer from '../../../components/layout/PageContainer';
import { tripEndpoints } from '../../../services/apiEndpoints';
import { ROUTES } from '../../../utils/constants';
import FamilyPanel from '../components/FamilyPanel';
import FriendsPanel from '../components/FriendsPanel';
import ParticipantSummary from '../components/ParticipantSummary';
import useParticipants from '../hooks/useParticipants';

export default function ParticipantsPage() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);
  const [tripError, setTripError] = useState(null);

  const participants = useParticipants(tripId, trip?.trip_type);

  useEffect(() => {
    let active = true;

    setTrip(null);
    setTripError(null);

    tripEndpoints
      .get(tripId)
      .then((data) => {
        if (active) setTrip(data);
      })
      .catch((err) => {
        if (active) setTripError(err.message);
      });

    return () => {
      active = false;
    };
  }, [tripId]);

  const isFamily = trip?.trip_type === 'FAMILY';

  return (
    <PageContainer>
      <Header
        eyebrow={
          <>
            Workspace · <b className="font-semibold text-ink">My Trips</b>
            {trip && (
              <>
                {' · '}
                <b className="font-semibold text-ink">{trip.name}</b>
              </>
            )}
          </>
        }
        title="Participants"
        subtitle={
          isFamily
            ? 'Organise families and their members for this trip.'
            : 'Manage friends attending this trip.'
        }
        actions={
          <Link to={ROUTES.tripDetails(tripId)} className="btn btn-ghost">
            <i className="ti ti-arrow-left" /> Back to trip
          </Link>
        }
      />

      {!trip ? (
        tripError ? (
          <EmptyState title="Trip not found" description={tripError} />
        ) : (
          <Loader label="Loading trip…" />
        )
      ) : (
        <>
          <ParticipantSummary
            summary={participants.summary}
            tripType={trip.trip_type}
            loading={participants.loading}
          />

          {participants.error && (
            <p className="mb-4 rounded-xl border border-[#F3C7C2] bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
              {participants.error}
            </p>
          )}

          <div
            id={isFamily ? 'families' : 'travelers'}
            className="scroll-mt-24"
          >
            {isFamily ? (
              <FamilyPanel
              families={participants.families}
              masterFamilies={participants.masterFamilies}
              loading={participants.loading}
              error={participants.error}
              addFamily={participants.addFamily}
              removeFamily={participants.removeFamily}
              updateFamily={participants.updateFamily}
              addMember={participants.addMember}
              updateMember={participants.updateMember}
              removeMember={participants.removeMember}
            />
          ) : (
            <FriendsPanel
              friends={participants.friends}
              masterFriends={participants.masterFriends}
              loading={participants.loading}
              error={participants.error}
              addFriend={participants.addFriend}
              updateFriend={participants.updateFriend}
              removeFriend={participants.removeFriend}
            />
            )}
          </div>
        </>
      )}
    </PageContainer>
  );
}
