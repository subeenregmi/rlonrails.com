import { ArrowRightIcon } from "@heroicons/react/16/solid";
import {
  CURRICULUM,
  type Line,
  type PlacedResource,
  type Resource,
  type ResourceKind,
  type Station,
} from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import { sourceHeading, sourceWord } from "@/lib/kinds";
import { isSourceComplete } from "@/lib/progress";
import { TFL_COLOURS } from "@/lib/tfl";
import { Tick } from "../Tick";
import { PanelTail } from "./PanelTail";
import { ResourceRow } from "./ResourceRow";
import { PanelHeading, TagNote } from "./ui";

const PARTS_HEADING: Partial<Record<ResourceKind, string>> = {
  chapter: "Chapters",
  video: "Lectures",
  code: "Repositories",
  site: "Pages",
  paper: "Papers",
  blog: "Posts",
};

/** The heading for a list of parts, taken from the kind that most of them are. */
function partsHeading(kinds: ResourceKind[]): string {
  const count = (kind: ResourceKind) => kinds.filter((other) => other === kind).length;
  const [first, ...rest] = new Set(kinds);
  const commonest = rest.reduce((best, kind) => (count(kind) > count(best) ? kind : best), first);
  return PARTS_HEADING[commonest] ?? "Readings";
}

/** The book, the course page or the homepage: the whole source, and not a part of it. */
const isWholeSource = ({ kind, role }: Resource) =>
  kind === "book" || kind === "course" || (kind === "site" && role === "optional");

interface SourceViewProps {
  station: Station;
  line: Line;
  /** The parts of this source that other stations teach. */
  parts: PlacedResource[];
  ticked: Record<string, boolean>;
  colour: string;
  saveError: boolean;
  onToggle: (resourceId: string) => void;
  onSelect: (id: string) => void;
}

/** A station that is a whole book or course. It lists the parts, and has no status to claim. */
export function SourceView({ station, line, parts, ticked, colour, saveError, onToggle, onSelect }: SourceViewProps) {
  const links = station.resources.filter(isWholeSource);
  const ownParts = station.resources.filter((resource) => !isWholeSource(resource));
  const allParts = [
    ...ownParts.map((resource) => ({ resource, taughtAt: null })),
    ...parts.map(({ resource, ...taughtAt }) => ({ resource, taughtAt })),
  ];

  const isTicked = (resource: Resource) => Boolean(ticked[resource.id]);
  const partsDone = allParts.filter(({ resource }) => isTicked(resource)).length;
  const done = partsDone + links.filter(isTicked).length;
  const total = allParts.length + links.length;
  const complete = isSourceComplete(CURRICULUM, station, ticked);
  const word = sourceWord(station);
  const picks = station.resources.filter((resource) => resource.role === "pick").length;

  return (
    <div className="px-5 pt-4">
      <p className="text-[13px] text-ink-soft leading-snug">{station.meta}</p>
      <TagNote tag={station.tag} />

      <div className="mt-4 flex items-center gap-1.5 text-[13px]">
        <span className={cx(complete && "font-bold")} style={complete ? { color: colour } : undefined}>
          {complete ? `Whole ${word} complete` : `Whole ${word} · ${done} of ${total}`}
        </span>
        {complete ? <Tick className="size-3.5" style={{ color: colour }} /> : null}
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-bar">
        <div
          className="h-full rounded-full transition-[width] duration-700"
          style={{ width: `${(100 * done) / total}%`, background: colour }}
        />
      </div>
      {saveError ? <p className="mt-1.5 text-[12px] text-tfl-red">Could not save to browser storage.</p> : null}

      <p className="mt-4 text-[14.5px] leading-normal">{station.idea}</p>
      <p className="mt-2 text-[12px] text-ink-faint leading-snug">
        Tick a part here or at the stop that teaches it — it is the same tick either way.
      </p>

      {links.length > 0 && (
        <>
          <PanelHeading>{sourceHeading(station)}</PanelHeading>
          <ul className="flex flex-col gap-1.5">
            {links.map((resource) => (
              <ResourceRow
                key={resource.id}
                resource={resource}
                done={isTicked(resource)}
                colour={colour}
                onToggle={onToggle}
              />
            ))}
          </ul>
        </>
      )}

      <PanelHeading>
        {partsHeading(allParts.map(({ resource }) => resource.kind))} · {partsDone} / {allParts.length}
      </PanelHeading>
      {picks > 1 && (
        <p className="mb-1.5 text-[11.5px] text-ink-faint">
          One of these is enough for this stop. The rest are there when a project asks for them.
        </p>
      )}
      <ul className="flex flex-col gap-1.5">
        {allParts.map(({ resource, taughtAt }) => {
          const partColour = taughtAt ? TFL_COLOURS[taughtAt.line.tfl] : colour;
          return (
            <ResourceRow
              key={resource.id}
              resource={resource}
              done={isTicked(resource)}
              colour={partColour}
              compact
              onToggle={onToggle}
            >
              {taughtAt ? (
                <button
                  type="button"
                  onClick={() => onSelect(taughtAt.station.id)}
                  title={`${taughtAt.line.name}: ${taughtAt.station.title}`}
                  className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full py-0.5 pr-1.5 pl-1 text-[11.5px] text-ink-soft hover:bg-tint-strong"
                >
                  <span className="relative -top-px size-2 flex-none rounded-full" style={{ background: partColour }} />
                  <span className="truncate">
                    {taughtAt.line.phase} · {taughtAt.station.name}
                  </span>
                  <ArrowRightIcon className="relative -top-px size-3 flex-none text-ink-faint" />
                </button>
              ) : (
                <span className="mt-1 block text-[11.5px] text-ink-faint">This stop</span>
              )}
            </ResourceRow>
          );
        })}
      </ul>

      <PanelTail station={station} line={line} onSelect={onSelect} />
    </div>
  );
}
