import { ActiveTripProvider } from './activeTripContext';

/**
 * Global providers live here. Routing is supplied by <RouterProvider /> in
 * App.jsx. The active trip is the single context shared by every
 * trip-dependent module.
 */
export default function Providers({ children }) {
  return (
    <ActiveTripProvider>{children}</ActiveTripProvider>
  );
}
