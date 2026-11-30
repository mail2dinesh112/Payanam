import { createBrowserRouter, Navigate } from 'react-router-dom';

import MainLayout from '../components/layout/MainLayout';
import ParticipantsPage from '../features/participants/pages/ParticipantsPage';
import ExpensesPage from '../features/expenses/pages/ExpensesPage';
import CreateTripPage from '../features/trips/pages/CreateTripPage';
import EditTripPage from '../features/trips/pages/EditTripPage';
import TripDetailsPage from '../features/trips/pages/TripDetailsPage';
import TripsPage from '../features/trips/pages/TripsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <Navigate to="/trips" replace /> },
      { path: 'trips', element: <TripsPage /> },
      { path: 'trips/new', element: <CreateTripPage /> },
      { path: 'trips/:tripId', element: <TripDetailsPage /> },
      { path: 'trips/:tripId/edit', element: <EditTripPage /> },
      { path: 'trips/:tripId/participants', element: <ParticipantsPage /> },
      { path: 'trips/:tripId/expenses', element: <ExpensesPage /> },
      { path: '*', element: <Navigate to="/trips" replace /> },
    ],
  },
]);
