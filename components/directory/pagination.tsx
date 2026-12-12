import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { buildHref } from "@/lib/directory/params";

type Props = {
  page: number;
  totalPages: number;
  basePath: string;
  params: Record<string, string | undefined>;
};

export function Pagination({ page, totalPages, basePath, params }: Props) {
  if (totalPages <= 1) return null;

  const hrefFor = (target: number) =>
    buildHref(basePath, {
      ...params,
      page: target === 1 ? undefined : String(target),
    });
  const disabled = `${buttonVariants({ variant: "outline", size: "sm" })} pointer-events-none opacity-50`;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3 pt-4"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Previous
        </Link>
      ) : (
        <span aria-disabled="true" className={disabled}>
          Previous
        </span>
      )}
      <span className="text-muted-foreground text-sm">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Next
        </Link>
      ) : (
        <span aria-disabled="true" className={disabled}>
          Next
        </span>
      )}
    </nav>
  );
}
