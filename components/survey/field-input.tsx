"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  NA,
  OTHER,
  choicesFor,
  otherKey,
  toList,
  type Answers,
  type SurveyField,
} from "@/lib/survey/types";
import { wordCount } from "@/lib/survey/validate";

type Props = {
  field: SurveyField;
  answers: Answers;
  error?: string;
  onChange: (id: string, value: string | string[]) => void;
};

const nativeControl =
  "border-input bg-background focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px]";

const inputTypes = {
  text: "text",
  email: "email",
  url: "url",
  phone: "tel",
  number: "number",
  time: "time",
} as const;

export function FieldInput({ field, answers, error, onChange }: Props) {
  const raw = answers[field.id];
  const text = typeof raw === "string" ? raw : "";
  const selected = toList(raw);
  const choices = choicesFor(field);
  const errorId = `${field.id}-error`;
  const describedBy = error ? errorId : undefined;
  const otherValue = answers[otherKey(field.id)];
  const showOther = selected.includes(OTHER);

  const label = (
    <>
      {field.label}
      {field.required ? (
        <span className="text-destructive" aria-hidden="true">
          {" "}
          *
        </span>
      ) : (
        <span className="text-muted-foreground font-normal"> (optional)</span>
      )}
    </>
  );

  const helper = field.helper ? (
    <p className="text-muted-foreground text-xs">{field.helper}</p>
  ) : null;

  const errorMessage = error ? (
    <p id={errorId} role="alert" className="text-destructive text-sm">
      {error}
    </p>
  ) : null;

  const otherInput = showOther ? (
    <Input
      aria-label={`${field.label}: please specify`}
      placeholder="Please specify"
      value={typeof otherValue === "string" ? otherValue : ""}
      onChange={(event) => onChange(otherKey(field.id), event.target.value)}
      className="mt-2"
    />
  ) : null;

  if (field.type === "radio" || field.type === "checkboxes") {
    const multiple = field.type === "checkboxes";
    return (
      <fieldset className="space-y-2" aria-describedby={describedBy}>
        <legend className="text-sm leading-none font-medium">{label}</legend>
        {helper}
        <div className="space-y-2 pt-1">
          {choices.map((choice) => {
            const checked = selected.includes(choice);
            const inputId = `${field.id}-${choice}`;
            return (
              <div key={choice} className="flex items-center gap-2">
                <input
                  id={inputId}
                  type={multiple ? "checkbox" : "radio"}
                  name={field.id}
                  checked={checked}
                  className="size-4"
                  onChange={() => {
                    if (!multiple) return onChange(field.id, choice);
                    onChange(
                      field.id,
                      checked
                        ? selected.filter((item) => item !== choice)
                        : [...selected, choice],
                    );
                  }}
                />
                <Label htmlFor={inputId} className="font-normal">
                  {choice}
                </Label>
              </div>
            );
          })}
        </div>
        {otherInput}
        {errorMessage}
      </fieldset>
    );
  }

  if (field.type === "select") {
    return (
      <div className="space-y-2">
        <Label htmlFor={field.id}>{label}</Label>
        {helper}
        <select
          id={field.id}
          className={nativeControl}
          value={text}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          onChange={(event) => onChange(field.id, event.target.value)}
        >
          <option value="">Select an option</option>
          {choices.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </select>
        {otherInput}
        {errorMessage}
      </div>
    );
  }

  const isNa = field.allowNa === true && text === NA;
  const typed = isNa ? "" : text;
  const naCheckbox = field.allowNa ? (
    <div className="flex items-center gap-2">
      <input
        id={`${field.id}-na`}
        type="checkbox"
        className="size-4"
        checked={isNa}
        onChange={(event) => onChange(field.id, event.target.checked ? NA : "")}
      />
      <Label htmlFor={`${field.id}-na`} className="font-normal">
        N/A
      </Label>
    </div>
  ) : null;

  if (field.type === "textarea") {
    const words = wordCount(typed);
    return (
      <div className="space-y-2">
        <Label htmlFor={field.id}>{label}</Label>
        {helper}
        <Textarea
          id={field.id}
          rows={4}
          placeholder={field.placeholder}
          value={typed}
          disabled={isNa}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          onChange={(event) => onChange(field.id, event.target.value)}
        />
        {field.maxWords ? (
          <p
            className={`text-xs ${words > field.maxWords ? "text-destructive" : "text-muted-foreground"}`}
          >
            {words} / {field.maxWords} words
          </p>
        ) : null}
        {naCheckbox}
        {errorMessage}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={field.id}>{label}</Label>
      {helper}
      <Input
        id={field.id}
        type={inputTypes[field.type as keyof typeof inputTypes] ?? "text"}
        placeholder={field.placeholder}
        value={typed}
        disabled={isNa}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onChange={(event) => onChange(field.id, event.target.value)}
      />
      {naCheckbox}
      {errorMessage}
    </div>
  );
}
