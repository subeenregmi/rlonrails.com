import { LockClosedIcon } from "@heroicons/react/16/solid";
import type { Line, Station } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import {
  deliverables,
  isOnRoute,
  type Progress,
  requirement,
  SKILLS,
  type Skill,
  STATUSES,
  type Status,
  stationProgress,
} from "@/lib/progress";
import { type Connection, PanelTail } from "./PanelTail";
import { ResourceRow } from "./ResourceRow";
import { PanelHeading, TagNote, TickButton, TickRow } from "./ui";

const STATUS_LABEL: Record<Status, string> = { unread: "Not started", reading: "Reading", read: "Done" };
const SKILL_LABEL: Record<Skill, string> = {
  understood: "Understood",
  implemented: "Implemented",
  investigated: "Investigated",
};
const SKILL_HINT: Record<Skill, string> = {
  understood: "I can explain it and say what it buys.",
  implemented: "I have written a working version myself.",
  investigated: "I have tested a claim about it with my own evidence.",
};

// Built once, because a new formatter costs tens of milliseconds on a phone.
let dateFormat: Intl.DateTimeFormat | null = null;
const formatDate = (iso: string) => {
  dateFormat ??= new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
  return dateFormat.format(new Date(iso));
};

interface StationViewProps {
  station: Station;
  line: Line;
  progress: Progress;
  /** Stations to read first that are still unread. */
  missing: Station[];
  connections: Connection[];
  colour: string;
  textColour: string;
  saveError: boolean;
  onStatus: (status: Status) => void;
  onSkill: (skill: Skill) => void;
  onToggleDeliverable: (deliverableId: string) => void;
  onToggleResource: (resourceId: string) => void;
  onSelect: (id: string) => void;
}

/** A station that the reader works through, with a status and skills to claim. */
export function StationView({
  station,
  line,
  progress,
  missing,
  connections,
  colour,
  textColour,
  saveError,
  onStatus,
  onSkill,
  onToggleDeliverable,
  onToggleResource,
  onSelect,
}: StationViewProps) {
  const { resources } = progress;
  const current = stationProgress(progress, station.id);
  const { required, pick, optional, met } = requirement(station, resources);
  const delivered = deliverables(station, current.deliverables);

  const readingNote =
    delivered.total > 0
      ? `${delivered.done} of ${delivered.total} deliverables`
      : `${required.done} of ${required.total} required${pick.total ? ` · ${pick.done} of ${pick.need} picked` : ""}`;
  const resourceGroups = [
    {
      title: "Required",
      items: station.resources.filter((resource) => !resource.role),
      count: `${required.done} / ${required.total}`,
      locked: false,
    },
    {
      title: `Pick at least ${pick.need}`,
      items: station.resources.filter((resource) => resource.role === "pick"),
      count: `${pick.done} / ${pick.total}`,
      locked: false,
    },
    {
      title: "Optional",
      items: station.resources.filter((resource) => resource.role === "optional"),
      count: `${optional.done} / ${optional.total}`,
      locked: !met,
    },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="px-5 pt-4">
      <p className="text-[13px] text-ink-soft leading-snug">{station.meta}</p>
      <TagNote
        tag={station.tag}
        note={
          isOnRoute(station, line, progress.tracks)
            ? undefined
            : `Not on your route. Pick ${line.short} in the menu if this specialisation is yours.`
        }
      />

      {station.outcome ? (
        <>
          <PanelHeading>What you can do after this</PanelHeading>
          <p className="text-[14.5px] leading-normal">{station.outcome}</p>
        </>
      ) : null}

      {missing.length > 0 && current.status !== "read" && (
        <div className="mt-5 rounded-xl border border-rule bg-tint px-3 py-2.5">
          <h3 className="mb-1.5 flex items-center gap-1.5 text-[11px] text-ink-faint uppercase tracking-[0.1em]">
            <LockClosedIcon className="size-3" /> Read first
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {missing.map((prerequisite) => (
              <button
                key={prerequisite.id}
                type="button"
                onClick={() => onSelect(prerequisite.id)}
                className="rounded-full bg-surface px-2.5 py-1 text-[12.5px] hover:bg-tint-strong"
              >
                {prerequisite.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <PanelHeading>Status</PanelHeading>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-tint p-1">
        {STATUSES.map((status) => {
          const active = current.status === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => onStatus(status)}
              className={cx(
                "rounded-lg px-2 py-2 text-[13px] transition",
                active ? "shadow-[0_2px_0_rgba(0,0,0,.12)]" : "text-ink-soft hover:bg-surface/70",
              )}
              style={active ? { background: colour, color: textColour } : undefined}
            >
              {STATUS_LABEL[status]}
            </button>
          );
        })}
      </div>
      <div className="mt-2 min-h-4 text-center text-[12px] text-ink-soft">
        {current.status === "read" && current.readAt && `Read on ${formatDate(current.readAt)}`}
        {current.status === "reading" && readingNote}
        {saveError ? <span className="block text-tfl-red">Could not save to browser storage.</span> : null}
      </div>

      <PanelHeading>Demonstrated</PanelHeading>
      <div className="flex flex-wrap gap-1.5">
        {SKILLS.map((skill) => {
          const demonstrated = current.skills.includes(skill);
          return (
            <button
              key={skill}
              type="button"
              onClick={() => onSkill(skill)}
              aria-pressed={demonstrated}
              title={SKILL_HINT[skill]}
              className={cx(
                "rounded-full border px-3 py-1.5 text-[12.5px] transition",
                demonstrated ? "border-transparent text-white" : "border-rule text-ink-soft hover:bg-tint",
              )}
              style={demonstrated ? { background: colour } : undefined}
            >
              {SKILL_LABEL[skill]}
            </button>
          );
        })}
      </div>

      {station.deliverables?.length ? (
        <>
          <PanelHeading>
            Deliverables · {delivered.done} / {delivered.total}
          </PanelHeading>
          <p className="mb-1.5 text-[11.5px] text-ink-faint">
            This station is done when these exist, not when the reading is ticked.
          </p>
          <ul className="flex flex-col gap-1.5">
            {station.deliverables.map(({ id, label }) => {
              const done = current.deliverables.includes(id);
              return (
                <TickRow key={id} on={done}>
                  <TickButton
                    on={done}
                    label={`${done ? "Mark not done" : "Mark done"}: ${label}`}
                    colour={colour}
                    className="mt-px rounded-md"
                    onToggle={() => onToggleDeliverable(id)}
                  />
                  <span className={cx("min-w-0 flex-1 text-[13.5px] leading-snug", done && "text-ink-soft")}>
                    {label}
                  </span>
                </TickRow>
              );
            })}
          </ul>
        </>
      ) : null}

      {resourceGroups.map((group) => (
        <div key={group.title} className={cx("transition-opacity", group.locked && "opacity-55")}>
          <PanelHeading className="flex items-center gap-1.5">
            {group.locked ? <LockClosedIcon className="size-3" /> : null}
            {group.title} · {group.count}
          </PanelHeading>
          {group.locked ? (
            <p className="mb-1.5 text-[11.5px] text-ink-faint">Unlocks when the required items are done.</p>
          ) : null}
          <ul className="flex flex-col gap-1.5">
            {group.items.map((resource) => (
              <ResourceRow
                key={resource.id}
                resource={resource}
                done={Boolean(resources[resource.id])}
                colour={colour}
                onToggle={onToggleResource}
              />
            ))}
          </ul>
        </div>
      ))}

      <PanelHeading>Key idea</PanelHeading>
      <p className="text-[14.5px] leading-normal">{station.idea}</p>
      <PanelTail station={station} line={line} connections={connections} onSelect={onSelect} />
    </div>
  );
}
