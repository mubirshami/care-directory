import Link from "next/link";

import { InstallButton } from "@/components/pwa/install-button";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="font-semibold">
            Care Directory
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <InstallButton />
            <Link href="/survey/care-directory-survey" className="underline">
              Submit a resource
            </Link>
            <Link href="/login" className="text-muted-foreground underline">
              Admin
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
