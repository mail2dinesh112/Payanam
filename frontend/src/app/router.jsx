import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';

import MainLayout from '../components/layout/MainLayout';
import TripGuard from './TripGuard';
import GlobalDashboardPage from '../features/dashboard/pages/GlobalDashboardPage';
import ParticipantsPage from '../features/participants/pages/ParticipantsPage';
import ExpensesPage from '../features/expenses/pages/ExpensesPage';
import ItineraryPage from '../features/itinerary/pages/ItineraryPage';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import HistoryPage from '../features/dashboard/pages/HistoryPage';

const MapPage = lazy(
  () => import('../features/maps/pages/MapPage'),
);
import CreateTripPage from '../features/trips/pages/CreateTripPage';
import EditTripPage from '../features/trips/pages/EditTripPage';
import TripDetailsPage from '../features/trips/pages/TripDetailsPage';
import TripsPage from '../features/trips/pages/TripsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <GlobalDashboardPage /> },
      { path: 'dashboard', element: <GlobalDashboardPage /> },
      { path: 'trips', element: <TripsPage /> },
      { path: 'trips/new', element: <CreateTripPage /> },
      { path: 'trips/:tripId', element: <TripDetailsPage /> },
      { path: 'trips/:tripId/edit', element: <EditTripPage /> },
      {
        path: 'trips/:tripId/participants',
        element: <TripGuard><ParticipantsPage /></TripGuard>,
      },
      {
        path: 'trips/:tripId/expenses',
        element: <TripGuard><ExpensesPage /></TripGuard>,
      },
      {
        path: 'trips/:tripId/itinerary',
        element: <TripGuard><ItineraryPage /></TripGuard>,
      },
      {
        path: 'trips/:tripId/dashboard',
        element: <TripGuard><DashboardPage /></TripGuard>,
      },
      { path: 'history', element: <HistoryPage /> },
      {
        path: 'trips/:tripId/map',
        element: (
          <Suspense fallback={<div className="p-8 text-sm text-ink-3">Loading map…</div>}>
            <TripGuard><MapPage /></TripGuard>
          </Suspense>
        ),
      },
      { path: '*', element: <Navigate to="/trips" replace /> },
    ],
  },
]);
