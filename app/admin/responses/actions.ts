"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { extractResource } from "@/lib/survey/to-resource";
import { parseAnswers, parseDefinition } from "@/lib/survey/types";

export async function reviewResponse(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "")
    .trim()
    .slice(0, 1000);
  if (decision !== "approve" && decision !== "reject")
    throw new Error("Invalid decision.");

  const response = await db.surveyResponse.findUnique({
    where: { id },
    include: { surveyVersion: true },
  });
  if (!response || response.status !== "PENDING")
    throw new Error("This response is not pending.");

  const review = {
    reviewNote: note || null,
    reviewerId: admin.id,
    reviewedAt: new Date(),
  };

  if (decision === "reject") {
    await db.surveyResponse.update({
      where: { id },
      data: { ...review, status: "REJECTED" },
    });
  } else {
    const definition = parseDefinition(response.surveyVersion.definition);
    const extracted = definition
      ? extractResource(definition, parseAnswers(response.answers))
      : null;
    if (!extracted)
      throw new Error(
        "This submission has no name, so it cannot become a resource.",
      );

    await db.$transaction([
      db.surveyResponse.update({
        where: { id },
        data: { ...review, status: "APPROVED" },
      }),
      db.resource.create({
        data: {
          ...extracted.fields,
          sourceResponse: { connect: { id } },
          categories: {
            connectOrCreate: extracted.categories.map((name) => ({
              where: { name },
              create: { name },
            })),
          },
        },
      }),
    ]);
  }

  revalidatePath("/admin/responses");
  revalidatePath("/admin/resources");
  revalidatePath("/");
  redirect("/admin/responses");
}
