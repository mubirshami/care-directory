import Link from "next/link";

import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth";
import { requireAdmin } from "@/lib/auth-guard";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/responses", label: "Responses" },
  { href: "/admin/resources", label: "Resources" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b p-4 md:w-56 md:border-r md:border-b-0">
        <p className="font-semibold">Care Directory</p>
        <p className="text-muted-foreground mb-4 text-xs break-all">
          {admin.email}
        </p>
        <nav className="flex flex-wrap gap-3 text-sm md:flex-col">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <form
          className="mt-4"
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <Button type="submit" variant="outline" size="sm">
            Log out
          </Button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
