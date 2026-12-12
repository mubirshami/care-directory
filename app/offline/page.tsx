export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold">You are offline</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        Check your connection and try again. Pages you have not opened before
        need the internet.
      </p>
    </main>
  );
}
