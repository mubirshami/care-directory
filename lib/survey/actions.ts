"use server";

import { db } from "@/lib/db";

import {
  findFieldByRole,
  formatAnswer,
  parseDefinition,
  type Answers,
} from "./types";
import { buildAnswersSchema, issuesToErrors, pickAnswers } from "./validate";

export type SubmitInput = {
  surveyId: string;
  answers: Answers;
  terms: boolean;
  website: string;
};

export type SubmitResult =
  { ok: true } | { ok: false; message: string; errors: Record<string, string> };

function fail(
  message: string,
  errors: Record<string, string> = {},
): SubmitResult {
  return { ok: false, message, errors };
}

export async function submitSurvey(input: SubmitInput): Promise<SubmitResult> {
  if (typeof input.website === "string" && input.website.trim() !== "")
    return { ok: true };

  const survey = await db.survey.findFirst({
    where: { id: String(input.surveyId), status: "PUBLISHED" },
    include: { currentVersion: true },
  });
  if (!survey?.currentVersion) return fail("This survey is not available.");

  const definition = parseDefinition(survey.currentVersion.definition);
  if (!definition) return fail("This survey is misconfigured.");

  const parsed = buildAnswersSchema(definition).safeParse(input.answers);
  const errors = parsed.success ? {} : issuesToErrors(parsed.error.issues);
  if (input.terms !== true)
    errors.terms = "You must accept the terms to continue.";
  if (!parsed.success || Object.keys(errors).length > 0) {
    return fail("Please fix the highlighted fields.", errors);
  }

  const answers = pickAnswers(definition, parsed.data);
  const nameField = findFieldByRole(definition, "name");
  const submitterLabel = nameField
    ? formatAnswer(nameField, answers).slice(0, 120)
    : "";

  await db.surveyResponse.create({
    data: {
      surveyVersionId: survey.currentVersion.id,
      answers,
      submitterLabel,
      status: "PENDING",
    },
  });

  return { ok: true };
}
