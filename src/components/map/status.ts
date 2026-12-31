import type { Line } from "@/lib/curriculum";
import { type Progress, statusOf } from "@/lib/progress";

const MARK = { unread: "u", reading: "g", read: "r" } as const;
const COMPLETE = "c";

/** One character per station, because a string that has not changed keeps a memoised line from drawing again. */
export const statusKeyOf = (line: Line, progress: Progress, completeSourceIds: Set<string>) =>
  line.stations
    .map(({ id }) => {
      const status = statusOf(progress, id);
      return status === "read" && completeSourceIds.has(id) ? COMPLETE : MARK[status];
    })
    .join("");

const isLit = (mark: string) => mark === MARK.read || mark === COMPLETE;

export const isComplete = (mark: string) => mark === COMPLETE;

export const statusClass = (mark: string) => (isLit(mark) ? "read" : mark === MARK.reading ? "reading" : "unread");

export const lightClass = (mark: string) => (isLit(mark) ? "lit" : mark === MARK.reading ? "warm" : null);

export const dimStation = (focusIds: Set<string> | null, id: string) =>
  focusIds ? String(!focusIds.has(id)) : undefined;
