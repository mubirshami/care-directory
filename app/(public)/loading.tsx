export default function Loading() {
  return (
    <div
      className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8"
      aria-busy="true"
    >
      <div className="bg-muted h-8 w-60 animate-pulse rounded" />
      <div className="bg-muted h-9 w-full animate-pulse rounded" />
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="bg-muted h-40 animate-pulse rounded-lg" />
        ))}
      </div>
    </div>
  );
}
