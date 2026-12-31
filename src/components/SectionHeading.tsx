import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export function SectionHeading({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <h2 id={id} className={cx("text-[11px] text-ink-soft uppercase tracking-[0.1em]", className)}>
      {children}
    </h2>
  );
}
