import { CURRICULUM, isSourceStation, type Line } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import { type Progress, type Status, statusOf } from "@/lib/progress";
import { PanelHeading, SourceIcon, TagBadge } from "./ui";

interface LineViewProps {
  line: Line;
  progress: Progress;
  colour: string;
  onSelect: (id: string) => void;
}

/** A line with no station picked: what it teaches, and its stations in order. */
export function LineView({ line, progress, colour, onSelect }: LineViewProps) {
  const dotFill: Record<Status, string> = {
    unread: "var(--surface)",
    reading: `linear-gradient(90deg, ${colour} 50%, var(--surface) 50%)`,
    read: colour,
  };

  return (
    <div className="px-5 pt-4">
      <p className="text-[13px] text-ink-soft leading-snug">{line.goal}</p>
      <PanelHeading>Where you are</PanelHeading>
      <p className="text-[14px] leading-normal">{line.problem}</p>
      <PanelHeading>What this line covers</PanelHeading>
      <p className="text-[14px] leading-normal">{line.approach}</p>
      <PanelHeading>What you leave with</PanelHeading>
      <p className="text-[14px] leading-normal">{line.outcome}</p>
      <PanelHeading>Stations</PanelHeading>
      <ol className="ml-2 border-l-[6px] pl-4" style={{ borderColor: colour }}>
        {line.stations.map((station) => {
          const status = statusOf(progress, station.id);
          return (
            <li key={station.id} className="relative">
              <button
                type="button"
                onClick={() => onSelect(station.id)}
                className="flex w-full items-start gap-2.5 rounded-lg p-2 text-left transition hover:bg-tint"
              >
                <span
                  className="absolute top-[13px] -left-[26px] size-3.5 rounded-full border-[3px]"
                  style={{ borderColor: colour, background: dotFill[status] }}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={cx(
                      "flex items-center gap-1.5 text-[13.5px] leading-snug",
                      status === "read" && "text-ink-soft",
                    )}
                  >
                    <span className="truncate">{station.name}</span>
                    {isSourceStation(CURRICULUM, station.id) && (
                      <SourceIcon station={station} className="size-3.5 flex-none text-ink-faint" />
                    )}
                  </span>
                  <span className="block truncate text-[11.5px] text-ink-faint">{station.title}</span>
                </span>
                <TagBadge tag={station.tag} className="px-2 py-0.5 text-[10px] tracking-[0.06em]" />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
