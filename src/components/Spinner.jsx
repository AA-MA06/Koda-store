export default function Spinner({ className = 'h-8 w-8' }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`${className} animate-spin rounded-full border-2 border-accent/25 border-t-accent`}
    />
  );
}
