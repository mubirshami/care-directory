import { z } from "zod";

export const OTHER = "Other";
export const NA = "N/A";

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const fieldTypes = [
  "text",
  "textarea",
  "email",
  "url",
  "phone",
  "zip",
  "number",
  "time",
  "select",
  "radio",
  "checkboxes",
] as const;

export const fieldRoles = [
  "name",
  "description",
  "specialties",
  "street",
  "city",
  "state",
  "zip",
  "phone",
  "website",
  "category",
  "ageRange",
  "waitTime",
  "hoursStartDay",
  "hoursEndDay",
  "hoursOpen",
  "hoursClose",
  "timeZone",
] as const;

export const fieldSchema = z.object({
  id: z.string().min(1),
  type: z.enum(fieldTypes),
  label: z.string().min(1),
  helper: z.string().optional(),
  placeholder: z.string().optional(),
  required: z.boolean(),
  options: z.array(z.string()).optional(),
  allowOther: z.boolean().optional(),
  allowNa: z.boolean().optional(),
  maxWords: z.number().int().positive().optional(),
  role: z.enum(fieldRoles).optional(),
});

export const sectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  fields: z.array(fieldSchema),
});

export const surveyDefinitionSchema = z.object({
  sections: z.array(sectionSchema),
});

export const answersSchema = z.record(
  z.string(),
  z.union([z.string(), z.array(z.string())]),
);

export type FieldType = (typeof fieldTypes)[number];
export type FieldRole = (typeof fieldRoles)[number];
export type SurveyField = z.infer<typeof fieldSchema>;
export type SurveySection = z.infer<typeof sectionSchema>;
export type SurveyDefinition = z.infer<typeof surveyDefinitionSchema>;
export type Answers = z.infer<typeof answersSchema>;

export function parseDefinition(raw: unknown): SurveyDefinition | null {
  const result = surveyDefinitionSchema.safeParse(raw);
  return result.success ? result.data : null;
}

export function parseAnswers(raw: unknown): Answers {
  const result = answersSchema.safeParse(raw);
  return result.success ? result.data : {};
}

export function allFields(definition: SurveyDefinition): SurveyField[] {
  return definition.sections.flatMap((section) => section.fields);
}

export function isChoiceField(field: SurveyField): boolean {
  return (
    field.type === "select" ||
    field.type === "radio" ||
    field.type === "checkboxes"
  );
}

export function otherKey(fieldId: string): string {
  return `${fieldId}__other`;
}

export function choicesFor(field: SurveyField): string[] {
  return [
    ...(field.options ?? []),
    ...(field.allowOther ? [OTHER] : []),
    ...(field.allowNa ? [NA] : []),
  ];
}

export function toList(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.filter((item) => item.trim() !== "");
  if (typeof value === "string" && value.trim() !== "") return [value.trim()];
  return [];
}

function otherText(field: SurveyField, answers: Answers): string {
  const other = answers[otherKey(field.id)];
  return typeof other === "string" ? other.trim() : "";
}

export function readAnswer(field: SurveyField, answers: Answers): string[] {
  const text = otherText(field, answers);
  return toList(answers[field.id]).map((value) =>
    value === OTHER && text ? text : value,
  );
}

export function formatAnswer(field: SurveyField, answers: Answers): string {
  const text = otherText(field, answers);
  return toList(answers[field.id])
    .map((value) => (value === OTHER && text ? `Other: ${text}` : value))
    .join(", ");
}

export function findFieldByRole(
  definition: SurveyDefinition,
  role: FieldRole,
): SurveyField | undefined {
  return allFields(definition).find((field) => field.role === role);
}
