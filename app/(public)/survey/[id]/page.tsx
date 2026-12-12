import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SurveyForm } from "@/components/survey/survey-form";
import { db } from "@/lib/db";
import { parseDefinition } from "@/lib/survey/types";

export const metadata: Metadata = { title: "Submit a resource" };

export default async function SurveyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const survey = await db.survey.findFirst({
    where: { id, status: "PUBLISHED" },
    include: { currentVersion: true },
  });
  const definition = survey?.currentVersion
    ? parseDefinition(survey.currentVersion.definition)
    : null;
  if (!survey || !definition) notFound();

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <SurveyForm
        surveyId={survey.id}
        title={survey.title}
        introText={survey.introText}
        closingMessage={survey.closingMessage}
        termsText={survey.termsText}
        definition={definition}
      />
    </div>
  );
}
