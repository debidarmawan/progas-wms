import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PageHeader({
  title,
  actionHref,
  actionLabel,
  children,
}: {
  title: string;
  actionHref?: string;
  actionLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h1 className="animate-in text-3xl font-semibold tracking-tight text-slate-900">
        {title}
      </h1>
      {children}
      {actionHref && actionLabel ? (
        <Link href={actionHref}>
          <Button size="lg">{actionLabel}</Button>
        </Link>
      ) : null}
    </div>
  );
}
