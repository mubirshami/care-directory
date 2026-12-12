import {
  DAY_NAMES,
  NA,
  allFields,
  readAnswer,
  type Answers,
  type FieldRole,
  type SurveyDefinition,
} from "./types";

export type ResourceFields = {
  name: string;
  description: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  website: string;
  ageRange: string;
  waitTime: string;
  hoursStartDay: number | null;
  hoursEndDay: number | null;
  hoursOpen: string | null;
  hoursClose: string | null;
  timeZone: string;
};

function textFor(
  definition: SurveyDefinition,
  answers: Answers,
  role: FieldRole,
): string {
  const field = allFields(definition).find((item) => item.role === role);
  if (!field) return "";
  return readAnswer(field, answers)
    .filter((value) => value !== NA)
    .join(", ");
}

function dayIndex(name: string): number | null {
  const index = DAY_NAMES.findIndex((day) => day === name);
  return index === -1 ? null : index;
}

export function extractResource(
  definition: SurveyDefinition,
  answers: Answers,
): { fields: ResourceFields; categories: string[] } | null {
  const name = textFor(definition, answers, "name");
  if (name === "") return null;

  const categoryField = allFields(definition).find(
    (field) => field.role === "category",
  );
  const categories = categoryField
    ? [
        ...new Set(
          readAnswer(categoryField, answers)
            .filter((value) => value !== NA)
            .map((value) => value.trim().slice(0, 60))
            .filter((value) => value !== ""),
        ),
      ]
    : [];

  return {
    fields: {
      name,
      description: [
        textFor(definition, answers, "specialties"),
        textFor(definition, answers, "description"),
      ]
        .filter(Boolean)
        .join(". "),
      street: textFor(definition, answers, "street"),
      city: textFor(definition, answers, "city"),
      state: textFor(definition, answers, "state"),
      zip: textFor(definition, answers, "zip"),
      phone: textFor(definition, answers, "phone"),
      website: textFor(definition, answers, "website"),
      ageRange: textFor(definition, answers, "ageRange"),
      waitTime: textFor(definition, answers, "waitTime"),
      hoursStartDay: dayIndex(textFor(definition, answers, "hoursStartDay")),
      hoursEndDay: dayIndex(textFor(definition, answers, "hoursEndDay")),
      hoursOpen: textFor(definition, answers, "hoursOpen") || null,
      hoursClose: textFor(definition, answers, "hoursClose") || null,
      timeZone: textFor(definition, answers, "timeZone") || "America/New_York",
    },
    categories,
  };
}
