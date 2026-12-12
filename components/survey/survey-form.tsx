"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";

import { FieldInput } from "@/components/survey/field-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { submitSurvey } from "@/lib/survey/actions";
import {
  allFields,
  type Answers,
  type SurveyDefinition,
} from "@/lib/survey/types";
import { buildAnswersSchema, issuesToErrors } from "@/lib/survey/validate";

type Props = {
  surveyId: string;
  title: string;
  introText: string;
  closingMessage: string;
  termsText: string;
  definition: SurveyDefinition;
};

function initialAnswers(definition: SurveyDefinition): Answers {
  const answers: Answers = {};
  for (const field of allFields(definition)) {
    answers[field.id] = field.type === "checkboxes" ? [] : "";
  }
  return answers;
}

export function SurveyForm({
  surveyId,
  title,
  introText,
  closingMessage,
  termsText,
  definition,
}: Props) {
  const schema = useMemo(() => buildAnswersSchema(definition), [definition]);
  const [answers, setAnswers] = useState<Answers>(() =>
    initialAnswers(definition),
  );
  const [terms, setTerms] = useState(false);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function setValue(id: string, value: string | string[]) {
    setAnswers((previous) => ({ ...previous, [id]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const parsed = schema.safeParse(answers);
    const found: Record<string, string> = parsed.success
      ? {}
      : issuesToErrors(parsed.error.issues);
    if (!terms) found.terms = "You must accept the terms to continue.";
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormError("Please fix the highlighted fields.");
      return;
    }

    startTransition(async () => {
      const result = await submitSurvey({ surveyId, answers, terms, website });
      if (result.ok) {
        setDone(true);
      } else {
        setErrors(result.errors);
        setFormError(result.message);
      }
    });
  }

  if (done) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Thank you</CardTitle>
          <CardDescription>
            {closingMessage ||
              "Your submission was received and is waiting for review."}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {introText ? (
          <p className="text-muted-foreground mt-2 text-sm whitespace-pre-line">
            {introText}
          </p>
        ) : null}
      </div>

      {definition.sections.map((section) => (
        <Card key={section.id}>
          <CardHeader>
            <CardTitle className="text-lg">{section.title}</CardTitle>
            {section.description ? (
              <CardDescription>{section.description}</CardDescription>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-5">
            {section.fields.map((field) => (
              <FieldInput
                key={field.id}
                field={field}
                answers={answers}
                error={errors[field.id]}
                onChange={setValue}
              />
            ))}
          </CardContent>
        </Card>
      ))}

      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label htmlFor="website">Leave this empty</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Terms and Conditions</CardTitle>
          {termsText ? <CardDescription>{termsText}</CardDescription> : null}
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-start gap-2">
            <input
              id="terms"
              type="checkbox"
              className="mt-1 size-4"
              checked={terms}
              aria-describedby={errors.terms ? "terms-error" : undefined}
              onChange={(event) => setTerms(event.target.checked)}
            />
            <label htmlFor="terms" className="text-sm">
              I acknowledge and agree to the terms and conditions above.
              <span className="text-destructive" aria-hidden="true">
                {" "}
                *
              </span>
            </label>
          </div>
          {errors.terms ? (
            <p
              id="terms-error"
              role="alert"
              className="text-destructive text-sm"
            >
              {errors.terms}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {formError ? (
        <p role="alert" className="text-destructive text-sm">
          {formError}
        </p>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Submitting..." : "Submit"}
      </Button>
    </form>
  );
}
