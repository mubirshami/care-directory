import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export type AdminSession = { id: string; name: string; email: string };

export async function requireAdmin(): Promise<AdminSession> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) redirect("/login");

  const user = await db.adminUser.findUnique({ where: { id } });
  if (!user || user.status !== "ACTIVE") redirect("/login");

  return { id: user.id, name: user.name, email: user.email };
}
