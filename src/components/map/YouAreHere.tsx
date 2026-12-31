import { fmt, type Pt } from "@/lib/geometry/vector";

export function YouAreHere({
  pt,
  colour,
  delay,
  onClick,
}: {
  pt: Pt;
  colour: string;
  delay: number;
  onClick: () => void;
}) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: pointer shortcut for selecting the station it marks
    <g
      className="you-are-here"
      transform={`translate(${fmt(pt)})`}
      style={{ "--delay": `${delay.toFixed(0)}ms` } as React.CSSProperties}
      onClick={onClick}
    >
      <g className="you-are-here-scale">
        <g className="you-are-here-bob">
          <path d="M -8 -50 L 0 -36 L 8 -50 Z" fill={colour} />
          <rect x={-68} y={-78} width={136} height={30} rx={15} fill={colour} />
          <circle cx={-51} cy={-63} r={5.5} fill="#fff" />
          <circle cx={-51} cy={-63} r={2.2} fill={colour} />
          <text
            x={-38}
            y={-63}
            textAnchor="start"
            dominantBaseline="middle"
            fill="#fff"
            fontSize={12.5}
            letterSpacing="0.08em"
          >
            YOU ARE HERE
          </text>
        </g>
      </g>
    </g>
  );
}
