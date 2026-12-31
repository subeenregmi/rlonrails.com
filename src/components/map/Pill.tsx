import { memo, useEffect, useRef, useState } from "react";
import type { Line, PillPoint } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import type { Rect } from "@/lib/geometry/vector";
import { isLightLine } from "@/lib/tfl";

export const Pill = memo(function PillSvg({
  line,
  at,
  colour,
  delay,
  dim,
}: {
  line: Line;
  at: PillPoint;
  colour: string;
  delay: number;
  dim?: string;
}) {
  const textRef = useRef<SVGTextElement>(null);
  const [box, setBox] = useState<Rect | null>(null);
  useEffect(() => {
    const measure = () => {
      const b = textRef.current?.getBBox();
      if (b) setBox({ x: b.x - 12, y: b.y - 5, w: b.width + 24, h: b.height + 10 });
    };
    measure();
    document.fonts.ready.then(measure);
  }, []);
  return (
    <g
      className={cx("pill dimmable", isLightLine(line.tfl) && "light")}
      data-line={line.id}
      data-dim={dim}
      style={{ "--c": colour, "--delay": `${delay.toFixed(0)}ms` } as React.CSSProperties}
    >
      {box ? <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={11} /> : null}
      <text ref={textRef} x={at.x} y={at.y} textAnchor={at.anchor} dominantBaseline="middle">
        {`${line.phase} · ${line.short}`.toUpperCase()}
      </text>
    </g>
  );
});
