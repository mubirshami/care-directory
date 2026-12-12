import { AnswerSections } from "@/components/survey/answer-sections";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOpenStatus } from "@/lib/directory/open-status";
import type { DirectoryItem } from "@/lib/directory/query";

type Props = { item: DirectoryItem; view: "cards" | "list" };

export function ResourceItem({ item, view }: Props) {
  const status = getOpenStatus(item);
  const address = [item.street, item.city, item.state, item.zip]
    .filter(Boolean)
    .join(", ");
  const safeWebsite = /^https?:\/\//.test(item.website) ? item.website : null;

  return (
    <Card>
      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <CardTitle className="text-lg">{item.name}</CardTitle>
          <div className="flex flex-wrap gap-2">
            {status !== "unknown" ? (
              <Badge variant={status === "open" ? "default" : "secondary"}>
                {status === "open" ? "Open now" : "Closed"}
              </Badge>
            ) : null}
            {item.distanceKm !== null ? (
              <Badge variant="outline">
                {item.distanceKm.toFixed(1)} km away
              </Badge>
            ) : null}
          </div>
        </div>
        {item.categories.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {item.categories.map((category) => (
              <Badge key={category.id} variant="secondary">
                {category.name}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {view === "cards" && item.description ? (
          <p className="text-muted-foreground line-clamp-3">
            {item.description}
          </p>
        ) : null}
        {address ? <p>{address}</p> : null}
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          {item.phone ? (
            <a
              className="underline"
              href={`tel:${item.phone.replace(/[^+\d]/g, "")}`}
            >
              {item.phone}
            </a>
          ) : null}
          {safeWebsite ? (
            <a
              className="underline"
              href={safeWebsite}
              target="_blank"
              rel="noopener noreferrer"
            >
              Website
            </a>
          ) : null}
        </p>
        <details className="group">
          <summary className="cursor-pointer text-sm font-medium underline">
            Read more
          </summary>
          <div className="mt-3 border-t pt-3">
            <AnswerSections
              definition={item.sourceResponse.surveyVersion.definition}
              answers={item.sourceResponse.answers}
            />
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
