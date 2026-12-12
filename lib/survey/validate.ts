import {
  NA,
  OTHER,
  allFields,
  answersSchema,
  choicesFor,
  isChoiceField,
  otherKey,
  toList,
  type Answers,
  type SurveyDefinition,
  type SurveyField,
} from "./types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\-.\s\d]{7,20}$/;
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function wordCount(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateField(
  field: SurveyField,
  answers: Answers,
): string | null {
  const raw = answers[field.id];
  const selected = toList(raw);

  if (selected.length === 0)
    return field.required ? "This field is required." : null;
  if (field.type !== "checkboxes" && Array.isArray(raw))
    return "Invalid answer.";

  if (isChoiceField(field)) {
    const allowed = new Set(choicesFor(field));
    if (selected.some((value) => !allowed.has(value)))
      return "Choose a valid option.";
    if (selected.includes(OTHER)) {
      const other = answers[otherKey(field.id)];
      if (typeof other !== "string" || other.trim() === "")
        return "Please specify your answer.";
      if (other.length > 200) return "Keep this under 200 characters.";
    }
    return null;
  }

  const value = selected[0] ?? "";
  if (field.allowNa && value === NA) return null;
  if (value.length > 5000) return "This answer is too long.";

  switch (field.type) {
    case "email":
      return EMAIL_PATTERN.test(value) ? null : "Enter a valid email address.";
    case "url":
      return isHttpUrl(value)
        ? null
        : "Enter a full web address starting with http:// or https://.";
    case "phone":
      return PHONE_PATTERN.test(value) ? null : "Enter a valid phone number.";
    case "zip":
      return ZIP_PATTERN.test(value) ? null : "Enter a 5-digit ZIP code.";
    case "number":
      return Number.isFinite(Number(value)) ? null : "Enter a number.";
    case "time":
      return TIME_PATTERN.test(value) ? null : "Enter a time like 09:00.";
    default:
      if (field.maxWords && wordCount(value) > field.maxWords) {
        return `Please keep this under ${field.maxWords} words.`;
      }
      return null;
  }
}

export function buildAnswersSchema(definition: SurveyDefinition) {
  const fields = allFields(definition);
  return answersSchema.superRefine((answers, ctx) => {
    for (const field of fields) {
      const message = validateField(field, answers);
      if (message) ctx.addIssue({ code: "custom", message, path: [field.id] });
    }
  });
}

export function issuesToErrors(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}

export function pickAnswers(
  definition: SurveyDefinition,
  answers: Answers,
): Answers {
  const clean: Answers = {};
  for (const field of allFields(definition)) {
    const value = answers[field.id];
    if (value === undefined) continue;
    clean[field.id] = value;
    const other = answers[otherKey(field.id)];
    if (typeof other === "string" && toList(value).includes(OTHER)) {
      clean[otherKey(field.id)] = other.trim();
    }
  }
  return clean;
}
