import Link from "next/link";
import { notFound } from "next/navigation";

import { AnswerSections } from "@/components/survey/answer-sections";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";

import { reviewResponse } from "../actions";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function ResponseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const response = await db.surveyResponse.findUnique({
    where: { id },
    include: { surveyVersion: true, reviewer: true },
  });
  if (!response) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/admin/responses"
        className="text-muted-foreground text-sm underline"
      >
        Back to responses
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">
          {response.submitterLabel || "Untitled"}
        </h1>
        <Badge
          variant={response.status === "REJECTED" ? "destructive" : "secondary"}
        >
          {response.status.toLowerCase()}
        </Badge>
      </div>
      <p className="text-muted-foreground text-sm">
        Submitted {dateFormat.format(response.createdAt)}
      </p>

      <Card>
        <CardContent className="pt-6">
          <AnswerSections
            definition={response.surveyVersion.definition}
            answers={response.answers}
          />
        </CardContent>
      </Card>

      {response.status === "PENDING" ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Review</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={reviewResponse} className="space-y-4">
              <input type="hidden" name="id" value={response.id} />
              <div className="space-y-2">
                <Label htmlFor="note">Note (optional)</Label>
                <Textarea id="note" name="note" rows={3} maxLength={1000} />
              </div>
              <div className="flex gap-3">
                <Button type="submit" name="decision" value="approve">
                  Approve
                </Button>
                <Button
                  type="submit"
                  name="decision"
                  value="reject"
                  variant="destructive"
                >
                  Reject
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="space-y-1 pt-6 text-sm">
            <p>
              Reviewed by {response.reviewer?.name ?? "an admin"}
              {response.reviewedAt
                ? ` on ${dateFormat.format(response.reviewedAt)}`
                : ""}
            </p>
            {response.reviewNote ? (
              <p className="text-muted-foreground">
                Note: {response.reviewNote}
              </p>
            ) : null}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
