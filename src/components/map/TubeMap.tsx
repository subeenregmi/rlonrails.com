"use client";

import {
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { CURRICULUM, findLine, findStation, type Line } from "@/lib/curriculum";
import type { IntroSchedule } from "@/lib/geometry/intro";
import { isThrough, type MapLayout } from "@/lib/geometry/layout";
import { surfaceGeometry } from "@/lib/geometry/surface";
import { boundsOf, type Pt } from "@/lib/geometry/vector";
import { isRead, type Progress, statusOf } from "@/lib/progress";
import { Island, River, Zones } from "./ground";
import { HerePin } from "./HerePin";
import { LinkLayer } from "./LinkLayer";
import { Minimap } from "./Minimap";
import { Pill } from "./Pill";
import { LineBooths, LineLamps } from "./scenery";
import { LineLabels, LineStations } from "./stations";
import { statusKeyOf } from "./status";
import { Track } from "./Track";
import { Trains } from "./Trains";
import { dashArray, trackSections } from "./track-sections";
import { useCamera } from "./useCamera";
import { useMapGestures } from "./useMapGestures";
import { useReadAnimation } from "./useReadAnimation";
import { YouAreHere } from "./YouAreHere";

export interface TubeMapHandle {
  flyToStation: (id: string) => void;
  flyToLine: (id: string) => void;
}

interface TubeMapProps {
  ref?: Ref<TubeMapHandle>;
  layout: MapLayout;
  schedule: IntroSchedule;
  hereId: string | null;
  nextIds: Record<string, string | null>;
  completeSourceIds: Set<string>;
  progress: Progress;
  colours: Record<string, string>;
  selectedId: string | null;
  focusLineId: string | null;
  trainCount: number;
  /** Mask the coloured tracks while the intro draws them in. */
  intro: boolean;
  /** Touch devices skip the drawn intro: shorter opening flight, trains appear sooner. */
  lite: boolean;
  /** The side panel, which covers the right of the map while it is open. */
  panelRef: RefObject<HTMLElement | null>;
  panelOpen: boolean;
  onSelect: (id: string | null) => void;
  onPinLine: (id: string | null) => void;
}

const LITE_TRAINS_DELAY_MS = 600;
const LITE_FLIGHT_MS = 2200;
const WORLD_ROOM = 40;
const LINE_ROOM = 150;
const STATION_VIEW_W = 1500;
const LINE_VIEW_W = 900;
const NUDGE_MARGIN = 24;

const byLine = <T,>(pick: (line: Line) => T): Record<string, T> =>
  Object.fromEntries(CURRICULUM.lines.map((line) => [line.id, pick(line)]));

export function TubeMap({
  ref,
  layout,
  schedule,
  hereId,
  nextIds,
  completeSourceIds,
  progress,
  colours,
  selectedId,
  focusLineId,
  trainCount,
  intro,
  lite,
  panelRef,
  panelOpen,
  onSelect,
  onPinLine,
}: TubeMapProps) {
  const islandClipId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const layerRef = useRef<SVGGElement>(null);
  const shieldRef = useRef<HTMLDivElement>(null);
  const stationsRef = useRef(new Map<string, SVGGElement>());
  const [hover, setHover] = useState<({ id: string } & Pt) | null>(null);

  const surface = useMemo(() => surfaceGeometry(layout, CURRICULUM), [layout]);
  const world = useMemo(() => boundsOf(surface.islandPolygon, WORLD_ROOM), [surface]);
  const camera = useCamera({
    svgRef,
    panelRef,
    panelOpen,
    world,
    openingFlightMs: lite ? LITE_FLIGHT_MS : Math.max(3000, schedule.total - 1200) + 1800,
  });
  const { subscribe, view, mapBox, aspect, seenShare, seenWidth, toScreen, measureHidden, isFlying, flyTo } = camera;

  const showStationName = (target: Element) => {
    const id = target.closest<SVGGElement>(".station")?.dataset.id;
    if (id === hover?.id) return;
    setHover(id ? { id, ...toScreen(layout.stations[id].pt) } : null);
  };
  const press = (target: Element) => {
    const stationId = target.closest<SVGElement>("[data-id]")?.dataset.id;
    if (stationId) onSelect(stationId);
    else onPinLine(target.closest<SVGElement>(".pill")?.dataset.line ?? null);
  };
  const gestures = useMapGestures({
    svgRef,
    shieldRef,
    camera,
    onMoveStart: useCallback(() => setHover(null), []),
    onHover: showStationName,
    onTap: press,
  });

  const animating = useReadAnimation({ progress, layout, colours, stationsRef, layerRef });

  useImperativeHandle(
    ref,
    () => ({
      flyToStation: (id) => {
        const station = layout.stations[id];
        if (station) flyTo(station.pt, Math.min(seenWidth(), STATION_VIEW_W), 700);
      },
      flyToLine: (id) => {
        const line = findLine(CURRICULUM, id);
        if (!line) return;
        const stations = line.stations.map(({ id: stationId }) => layout.stations[stationId].pt);
        const { x, y, w, h } = boundsOf(stations, LINE_ROOM);
        flyTo({ x: x + w / 2, y: y + h / 2 }, Math.max(w, h * aspect() * seenShare(), LINE_VIEW_W));
      },
    }),
    [layout, flyTo, aspect, seenShare, seenWidth],
  );

  // The panel can open over the station that opened it, so the camera brings
  // that station into the part of the map that stays visible.
  useEffect(() => {
    if (!selectedId || isFlying()) return;
    const station = layout.stations[selectedId];
    const hidden = measureHidden(panelOpen);
    if (!station || hidden === 0) return;
    const visibleW = mapBox().width * (1 - hidden);
    if (toScreen(station.pt).x < visibleW - NUDGE_MARGIN) return;
    flyTo(station.pt, seenWidth(), 500);
  }, [selectedId, panelOpen, layout, measureHidden, isFlying, mapBox, toScreen, flyTo, seenWidth]);

  const sections = useMemo(
    () => byLine((line) => trackSections(line, layout, progress, animating)),
    [layout, progress, animating],
  );
  const solidByLine = useMemo(() => byLine((line) => sections[line.id].solid), [sections]);
  const activeLines = useMemo(
    () => new Set(CURRICULUM.lines.filter((line) => solidByLine[line.id].length > 0).map((line) => line.id)),
    [solidByLine],
  );
  const statusKeys = useMemo(
    () => byLine((line) => statusKeyOf(line, progress, completeSourceIds)),
    [progress, completeSourceIds],
  );
  const readEnds = useMemo(
    () =>
      byLine((line) =>
        layout.lines[line.id].termini.map((end) => (isRead(progress, end.stationId) ? "1" : "0")).join(""),
      ),
    [layout, progress],
  );
  const litLinks = useMemo(
    () => CURRICULUM.links.map(([a, b]) => (isRead(progress, a) && isRead(progress, b) ? "1" : "0")).join(""),
    [progress],
  );
  const focusIds = useMemo(() => {
    if (!focusLineId) return null;
    const line = findLine(CURRICULUM, focusLineId);
    if (!line) return null;
    const ids = new Set(line.stations.map((station) => station.id));
    if (line.from) ids.add(line.from);
    for (const waypoint of line.path) if (isThrough(waypoint)) ids.add(waypoint.through);
    return ids;
  }, [focusLineId]);

  const register = useCallback((id: string, element: SVGGElement | null) => {
    if (element) stationsRef.current.set(id, element);
    else stationsRef.current.delete(id);
  }, []);

  const here = hereId ? layout.stations[hereId] : null;
  const selectedLineId = selectedId ? layout.stations[selectedId]?.lineId : null;
  const hovered = hover ? findStation(CURRICULUM, hover.id) : null;
  const hoveredStatus = hover ? statusOf(progress, hover.id) : "unread";
  const dim = (lineId: string) => (focusLineId ? String(lineId !== focusLineId) : undefined);

  return (
    <>
      <svg
        ref={svgRef}
        className="map-svg absolute inset-0 size-full"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="RL curriculum tube map"
        onPointerDown={gestures.onPointerDown}
        onPointerMove={gestures.onPointerMove}
        onPointerUp={gestures.onPointerUp}
        onPointerCancel={gestures.onPointerCancel}
        onPointerLeave={() => setHover(null)}
      >
        <Island surface={surface} clipId={islandClipId} />
        <Zones clipId={islandClipId} />
        <g>
          {CURRICULUM.lines.map((line) => (
            <Track
              key={line.id}
              line={line}
              layout={layout}
              schedule={schedule}
              colour={colours[line.id]}
              dash={dashArray(sections[line.id].solid, layout.lines[line.id].length)}
              frontier={sections[line.id].frontier}
              readEnds={readEnds[line.id]}
              masked={intro}
              dim={dim(line.id)}
            />
          ))}
        </g>
        <g ref={layerRef} />
        <g>
          {CURRICULUM.lines.map((line) => (
            <LineLamps
              key={line.id}
              line={line}
              layout={layout}
              schedule={schedule}
              statusKey={statusKeys[line.id]}
              focusIds={focusIds}
            />
          ))}
        </g>
        <g>
          {CURRICULUM.lines.map((line) => (
            <LineBooths
              key={line.id}
              line={line}
              layout={layout}
              schedule={schedule}
              statusKey={statusKeys[line.id]}
              focusIds={focusIds}
            />
          ))}
        </g>
        <River layout={layout} surface={surface} colours={colours} />
        <LinkLayer layout={layout} colours={colours} litKey={litLinks} selectedId={selectedId} />
        <g>
          {CURRICULUM.lines.map((line) => (
            <Pill
              key={line.id}
              line={line}
              at={layout.pills[line.id]}
              colour={colours[line.id]}
              delay={schedule.lineStart[line.id] + 600}
              dim={dim(line.id)}
            />
          ))}
        </g>
        <g>
          {CURRICULUM.lines.map((line) => (
            <LineStations
              key={line.id}
              line={line}
              layout={layout}
              schedule={schedule}
              colour={colours[line.id]}
              statusKey={statusKeys[line.id]}
              nextId={nextIds[line.id]}
              hereId={here?.lineId === line.id ? hereId : null}
              selectedId={selectedLineId === line.id ? selectedId : null}
              focusIds={focusIds}
              register={register}
            />
          ))}
        </g>
        <g>
          {CURRICULUM.lines.map((line) => (
            <LineLabels
              key={line.id}
              line={line}
              layout={layout}
              schedule={schedule}
              colour={colours[line.id]}
              statusKey={statusKeys[line.id]}
              nextId={nextIds[line.id]}
              selectedId={selectedLineId === line.id ? selectedId : null}
              focusIds={focusIds}
            />
          ))}
        </g>
        {here ? (
          <YouAreHere
            pt={here.pt}
            colour={colours[here.lineId]}
            delay={schedule.total}
            onClick={() => onSelect(hereId)}
          />
        ) : null}
      </svg>
      <Trains
        layout={layout}
        intervals={solidByLine}
        count={trainCount}
        focusLineId={focusLineId}
        subscribe={subscribe}
        river={surface.river}
        revealAfterMs={lite ? LITE_TRAINS_DELAY_MS : schedule.total}
      />
      <div ref={shieldRef} className="drag-shield absolute inset-0 hidden" />
      {here ? (
        <HerePin
          pt={here.pt}
          colour={colours[here.lineId]}
          mapBox={mapBox}
          subscribe={subscribe}
          onClick={() => flyTo(here.pt, Math.min(view().w, STATION_VIEW_W), 700)}
        />
      ) : null}

      {hover && hovered ? (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+14px)] whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-[12.5px] text-paper shadow-[0_6px_18px_rgba(0,0,0,.18)] after:absolute after:-bottom-[5px] after:left-1/2 after:size-2.5 after:-translate-x-1/2 after:rotate-45 after:bg-ink"
          style={{ left: hover.x, top: hover.y }}
        >
          {hovered.station.name}
          <small className="block text-[11px] opacity-70">
            {hovered.line.name} · {hovered.station.tag}
            {hoveredStatus !== "unread" && ` · ${hoveredStatus}`}
          </small>
        </div>
      ) : null}

      <Minimap
        layout={layout}
        surface={surface}
        colours={colours}
        activeLines={activeLines}
        subscribe={subscribe}
        onJump={(centre) => {
          camera.centreOn(centre, view().w);
          camera.settle();
        }}
      />
    </>
  );
}
