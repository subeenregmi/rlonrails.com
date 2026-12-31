import { ArrowTopRightOnSquareIcon } from "@heroicons/react/16/solid";
import type { ReactNode } from "react";
import type { Resource, Station, Tag } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import { KIND_ICON, sourceKind } from "@/lib/kinds";
import { Tick } from "../Tick";

const TAG_LABEL: Record<Tag, string> = {
  core: "Core",
  track: "Track",
  reference: "Reference",
  exercise: "Exercise",
};
const TAG_NOTE: Record<Tag, string> = {
  core: "Everyone needs this one.",
  track: "Needed for this specialisation, not for everyone.",
  reference: "Come back to it when a project asks for it.",
  exercise: "Done when the deliverables below exist.",
};
const TAG_STYLE: Record<Tag, string> = {
  core: "bg-tfl-red",
  track: "bg-[#5A5D61]",
  reference: "bg-ink-faint",
  exercise: "bg-tfl-blue",
};

export function PanelHeading({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <h3 className={cx("mt-5 mb-1.5 text-[11px] text-ink-faint uppercase tracking-[0.1em]", className)}>{children}</h3>
  );
}

export function TagBadge({ tag, className }: { tag: Tag; className: string }) {
  return (
    <span className={cx("flex-none rounded-full text-white uppercase", TAG_STYLE[tag], className)}>
      {TAG_LABEL[tag]}
    </span>
  );
}

/** What a station asks of the reader. The note replaces the usual one for its tag. */
export function TagNote({ tag, note = TAG_NOTE[tag] }: { tag: Tag; note?: string }) {
  return (
    <div className="mt-3 flex items-baseline gap-2">
      <TagBadge tag={tag} className="inline-block px-2.5 py-1 text-[11px] tracking-[0.08em]" />
      <span className="text-[12px] text-ink-faint leading-snug">{note}</span>
    </div>
  );
}

/** What a source station is, as a shape: a book, a course, a set of repositories. */
export function SourceIcon({ station, className }: { station: Station; className?: string }) {
  const Icon = KIND_ICON[sourceKind(station)];
  return <Icon className={className} aria-hidden="true" />;
}

interface TickButtonProps {
  on: boolean;
  label: string;
  colour: string;
  className: string;
  onToggle: () => void;
}

export function TickButton({ on, label, colour, className, onToggle }: TickButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      aria-label={label}
      className={cx("flex size-5 flex-none items-center justify-center border-2 text-white transition", className)}
      style={{ borderColor: colour, background: on ? colour : "var(--surface)" }}
    >
      {on ? <Tick className="size-3" /> : null}
    </button>
  );
}

export function TickRow({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <li
      className={cx(
        "flex items-start gap-2.5 rounded-lg border px-2.5 py-2 transition",
        on ? "border-transparent bg-tint" : "border-rule bg-surface",
      )}
    >
      {children}
    </li>
  );
}

/** A link to a resource. Its "opens elsewhere" mark never wraps away from the last word. */
export function ResourceLink({ resource, done }: { resource: Resource; done: boolean }) {
  const lastWord = resource.label.lastIndexOf(" ") + 1;
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noreferrer noopener"
      className={cx("block text-[13.5px] leading-snug underline-offset-2 hover:underline", done && "text-ink-soft")}
    >
      {resource.label.slice(0, lastWord)}
      <span className="whitespace-nowrap">
        {resource.label.slice(lastWord)}
        <ArrowTopRightOnSquareIcon className="ml-1 inline size-3 align-[-1px] text-ink-faint" />
      </span>
    </a>
  );
}
