import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/16/solid";
import type { Line, Station } from "@/lib/curriculum";
import { TFL_COLOURS } from "@/lib/tfl";
import { PanelHeading } from "./ui";

export interface Connection {
  station: Station;
  line: Line;
  direction: "to" | "from";
  read: boolean;
}

interface PanelTailProps {
  station: Station;
  line: Line;
  connections?: Connection[];
  onSelect: (id: string) => void;
}

/** The end of every station's panel: where the idea leads, and where to go next. */
export function PanelTail({ station, line, connections = [], onSelect }: PanelTailProps) {
  const index = line.stations.indexOf(station);
  const previous = index > 0 ? line.stations[index - 1] : null;
  const next = line.stations.at(index + 1) ?? null;

  return (
    <>
      <PanelHeading>Forward link</PanelHeading>
      <p className="text-[14.5px] leading-normal">{station.fwd}</p>

      {connections.length > 0 && (
        <>
          <PanelHeading>Connections</PanelHeading>
          <div className="flex flex-wrap gap-1.5">
            {connections.map((connection) => (
              <button
                key={connection.station.id}
                type="button"
                onClick={() => onSelect(connection.station.id)}
                title={`${connection.line.name}: ${connection.station.title}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-tint py-1 pr-2.5 pl-1.5 text-[12.5px] hover:bg-tint-strong"
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{
                    background: TFL_COLOURS[connection.line.tfl],
                    boxShadow: connection.read ? "inset 0 0 0 2px var(--surface)" : undefined,
                  }}
                />
                {connection.station.name}
                {connection.direction === "to" ? (
                  <ArrowRightIcon className="size-3 text-ink-faint" />
                ) : (
                  <ArrowLeftIcon className="size-3 text-ink-faint" />
                )}
              </button>
            ))}
          </div>
        </>
      )}

      <PanelHeading>About this line</PanelHeading>
      <p className="text-[13px] text-ink-soft leading-normal">{line.goal}</p>

      <div className="mt-5 flex justify-between gap-2">
        <button
          type="button"
          disabled={!previous}
          onClick={() => previous && onSelect(previous.id)}
          className="flex flex-1 items-center gap-1.5 rounded-full bg-tint px-3.5 py-2 text-left text-[13px] hover:bg-tint-strong disabled:cursor-default disabled:opacity-40"
        >
          <ArrowLeftIcon className="size-3.5 flex-none" />
          <span className="truncate">{previous ? previous.name : "Start of line"}</span>
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => next && onSelect(next.id)}
          className="flex flex-1 items-center justify-end gap-1.5 rounded-full bg-tint px-3.5 py-2 text-right text-[13px] hover:bg-tint-strong disabled:cursor-default disabled:opacity-40"
        >
          <span className="truncate">{next ? next.name : "End of line"}</span>
          <ArrowRightIcon className="size-3.5 flex-none" />
        </button>
      </div>
    </>
  );
}
