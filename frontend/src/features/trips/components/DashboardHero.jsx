import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Header from '../../../components/layout/Header';
import { tripEndpoints } from '../../../services/apiEndpoints';
import { ROUTES } from '../../../utils/constants';
import BoardingPass from './BoardingPass';

export default function DashboardHero() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    let active = true;

    tripEndpoints
      .list()
      .then((data) => {
        if (active) setTrips(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setTrips([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const [nextTripDetail, setNextTripDetail] = useState(null);

  const activeTrips = trips.filter((trip) => !trip.is_archived);
  const nextTrip =
    activeTrips.find((trip) => trip.status === 'Upcoming') ??
    activeTrips.find((trip) => trip.status === 'Ongoing') ??
    activeTrips[0];
  const nextTripId = nextTrip?.id;

  useEffect(() => {
    if (!nextTripId) {
      setNextTripDetail(null);
      return undefined;
    }

    let active = true;

    tripEndpoints
      .get(nextTripId)
      .then((data) => {
        if (active) setNextTripDetail(data);
      })
      .catch(() => {
        if (active) setNextTripDetail(null);
      });

    return () => {
      active = false;
    };
  }, [nextTripId]);

  const stopCount = nextTripDetail?.destinations?.length ?? 0;

  const goToCreate = () => navigate(ROUTES.createTrip);

  return (
    <Header
      eyebrow={
        <>
          Good morning, <b className="font-semibold text-ink">Dinesh</b>
        </>
      }
      title={
        <>
          Plan it <span className="hl">together</span>,
          <br />
          travel it better.
        </>
      }
      subtitle={
        <span className="flex flex-wrap gap-x-5 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <i className="ti ti-luggage text-[17px] text-primary-2" />
            {activeTrips.length} active trips
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="ti ti-map-pin text-[17px] text-primary-2" />
            {activeTrips.length === 0
              ? 'Your first trip awaits'
              : `${stopCount} ${stopCount === 1 ? 'stop' : 'stops'} on next trip`}
          </span>
        </span>
      }
      actions={
        <>
          <button type="button" className="btn btn-ghost" onClick={goToCreate}>
            <i className="ti ti-plus" /> New trip
          </button>
          <button type="button" className="btn btn-ghost" onClick={goToCreate}>
            <i className="ti ti-users-plus" /> Join with code
          </button>
        </>
      }
    >
      <BoardingPass
        trip={nextTripDetail ?? nextTrip}
        onNewTrip={goToCreate}
      />
    </Header>
  );
}
