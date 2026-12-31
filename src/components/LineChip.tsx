import type { Line } from "@/lib/curriculum";
import { TFL_COLOURS, textOn } from "@/lib/tfl";

export function LineChip({ line }: { line: Line }) {
  return (
    <span
      className="rounded-full px-2 py-px text-[11px]"
      style={{ background: TFL_COLOURS[line.tfl], color: textOn(line.tfl) }}
    >
      {line.short}
    </span>
  );
}
