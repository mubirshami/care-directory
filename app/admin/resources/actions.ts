"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";

function refresh() {
  revalidatePath("/admin/resources");
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function setResourceActive(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "true";
  await db.resource.update({ where: { id }, data: { isActive: active } });
  refresh();
}

export async function deleteResource(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await db.resource.delete({ where: { id } });
  refresh();
}
