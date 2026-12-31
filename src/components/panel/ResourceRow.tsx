import type { ReactNode } from "react";
import type { Resource } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import { KindBadge } from "@/lib/kinds";
import { ResourceLink, TickButton, TickRow } from "./ui";

interface ResourceRowProps {
  resource: Resource;
  done: boolean;
  colour: string;
  /** Leaves out the word on the badge, to make room for what is under the link. */
  compact?: boolean;
  onToggle: (resourceId: string) => void;
  children?: ReactNode;
}

export function ResourceRow({ resource, done, colour, compact = false, onToggle, children }: ResourceRowProps) {
  return (
    <TickRow on={done}>
      <TickButton
        on={done}
        label={`Mark ${resource.label} ${done ? "not done" : "done"}`}
        colour={colour}
        className={cx("rounded-full", compact && "mt-px")}
        onToggle={() => onToggle(resource.id)}
      />
      <div className="min-w-0 flex-1">
        <ResourceLink resource={resource} done={done} />
        {children}
      </div>
      <KindBadge kind={resource.kind} compact={compact} className="mt-px" />
    </TickRow>
  );
}
