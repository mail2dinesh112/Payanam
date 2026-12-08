import FloatingLoader from '../loader/floating-flight/FloatingLoader';

export default function Loader({ label = 'Loading…' }) {
  return <FloatingLoader message={label} height={140} />;
}
