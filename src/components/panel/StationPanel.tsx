"use client";

import Link from "next/link";
import { type Ref, useState } from "react";
import { curriculumPath, type Line, type PlacedResource, type Station } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import { lineProgress, type Progress, type Skill, type Status } from "@/lib/progress";
import { TFL_COLOURS, textOn } from "@/lib/tfl";
import { CloseButton } from "../CloseButton";
import { LineView } from "./LineView";
import type { Connection } from "./PanelTail";
import { SourceView } from "./SourceView";
import { StationView } from "./StationView";
import { SourceIcon } from "./ui";

export interface PanelView {
  station: Station | null;
  line: Line | null;
  /** The parts of this station's book or course that other stations teach. */
  parts: PlacedResource[];
  connections: Connection[];
  missing: Station[];
}

interface StationPanelProps {
  ref?: Ref<HTMLElement>;
  view: PanelView;
  progress: Progress;
  saveError: boolean;
  onStatus: (status: Status) => void;
  onSkill: (skill: Skill) => void;
  onToggleDeliverable: (deliverableId: string) => void;
  onToggleResource: (resourceId: string) => void;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function StationPanel({
  ref,
  view,
  progress,
  saveError,
  onStatus,
  onSkill,
  onToggleDeliverable,
  onToggleResource,
  onSelect,
  onClose,
}: StationPanelProps) {
  const open = Boolean(view.line);
  // The last view stays on screen while the panel slides away.
  const [shown, setShown] = useState(open ? view : null);
  if (open && view !== shown) setShown(view);

  const { station, line, parts, connections, missing } = shown ?? view;
  const colour = line ? TFL_COLOURS[line.tfl] : "#0019A8";
  const textColour = line ? textOn(line.tfl) : "#fff";
  const isSource = parts.length > 0;

  return (
    <aside
      ref={ref}
      className={cx(
        "absolute inset-y-0 right-0 z-30 w-full overflow-y-auto overflow-x-hidden overscroll-contain border-rule border-l bg-surface transition-transform duration-[380ms] ease-[cubic-bezier(.2,.8,.2,1)] sm:w-[calc(380px+var(--safe-right))]",
        open ? "translate-x-0" : "translate-x-full",
      )}
      style={{ "--c": colour, "--on": textColour } as React.CSSProperties}
      aria-hidden={!open}
      onTransitionEnd={(event) => {
        const hasSlidAway =
          !open &&
          event.target === event.currentTarget &&
          (event.propertyName === "translate" || event.propertyName === "transform");
        if (hasSlidAway) setShown(null);
      }}
    >
      {line ? (
        <div key={station?.id ?? line.id} className="panel-switch w-full pb-[calc(1.5rem+var(--safe-bottom))]">
          <header
            className="relative px-5 pt-[calc(1rem+var(--safe-top))] pb-4"
            style={{ background: colour, color: textColour }}
          >
            <CloseButton
              className="top-[calc(0.5rem+var(--safe-top))] right-2 z-10"
              style={{ color: textColour }}
              onClose={onClose}
            />
            <div className="flex items-center gap-1.5 pr-8 text-[11px] uppercase tracking-[0.1em] opacity-90">
              {isSource && station ? <SourceIcon station={station} className="size-3.5 flex-none" /> : null}
              <span className="truncate">
                {line.phase} · {station ? line.name : `${line.stations.length} stops`}
              </span>
            </div>
            <h2 className="mt-1.5 text-[20px] leading-tight">{station ? station.title : line.name}</h2>
            <Link
              href={`${curriculumPath(line)}${station ? `#${station.id}` : ""}`}
              prefetch={false}
              className="mt-2 inline-block text-xs underline underline-offset-2"
            >
              Read in the curriculum
            </Link>
            <div className="mt-2.5 text-[12px] opacity-80">
              {station
                ? `Stop ${line.stations.indexOf(station) + 1} of ${line.stations.length} · ${station.name}`
                : `${lineProgress(line, progress).read} of ${line.stations.length} stations read`}
            </div>
          </header>

          {station ? null : <LineView line={line} progress={progress} colour={colour} onSelect={onSelect} />}
          {station && isSource ? (
            <SourceView
              station={station}
              line={line}
              parts={parts}
              ticked={progress.resources}
              colour={colour}
              saveError={saveError}
              onToggle={onToggleResource}
              onSelect={onSelect}
            />
          ) : null}
          {station && !isSource ? (
            <StationView
              station={station}
              line={line}
              progress={progress}
              missing={missing}
              connections={connections}
              colour={colour}
              textColour={textColour}
              saveError={saveError}
              onStatus={onStatus}
              onSkill={onSkill}
              onToggleDeliverable={onToggleDeliverable}
              onToggleResource={onToggleResource}
              onSelect={onSelect}
            />
          ) : null}
        </div>
      ) : null}
    </aside>
  );
}
