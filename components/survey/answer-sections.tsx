import {
  formatAnswer,
  parseAnswers,
  parseDefinition,
} from "@/lib/survey/types";

type Props = { definition: unknown; answers: unknown };

export function AnswerSections({ definition, answers }: Props) {
  const parsedDefinition = parseDefinition(definition);
  if (!parsedDefinition) {
    return (
      <p className="text-muted-foreground text-sm">
        Answers are not available.
      </p>
    );
  }
  const data = parseAnswers(answers);

  return (
    <div className="space-y-5">
      {parsedDefinition.sections.map((section) => {
        const rows = section.fields
          .map((field) => ({ field, value: formatAnswer(field, data) }))
          .filter((row) => row.value !== "");
        if (rows.length === 0) return null;

        return (
          <section key={section.id}>
            <h4 className="text-sm font-semibold">{section.title}</h4>
            <dl className="mt-2 space-y-2">
              {rows.map(({ field, value }) => (
                <div key={field.id}>
                  <dt className="text-muted-foreground text-xs">
                    {field.label}
                  </dt>
                  <dd className="text-sm break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </div>
  );
}
