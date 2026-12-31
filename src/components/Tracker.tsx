"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { readDays } from "@/lib/activity";
import { allStations, CURRICULUM, findLine, findResource, findStation, partsOf, rideOrder } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import { introSchedule } from "@/lib/geometry/intro";
import { computeLayout } from "@/lib/geometry/layout";
import {
  chooseDue,
  isRead,
  isSourceComplete,
  lineProgress,
  missingPrereqs,
  nextOnLine,
  nextStop,
  type Progress,
  parsedProgress,
  totals,
} from "@/lib/progress";
import { progressStore } from "@/lib/storage";
import { TFL_COLOURS } from "@/lib/tfl";
import { CurriculumHelpLink } from "./CurriculumHelpLink";
import { Dialog, type DialogMessage } from "./Dialog";
import { JourneyStrip } from "./JourneyStrip";
import { TubeMap, type TubeMapHandle } from "./map/TubeMap";
import { FloatingBar } from "./menu/FloatingBar";
import type { Connection } from "./panel/PanelTail";
import { type PanelView, StationPanel } from "./panel/StationPanel";
import { Roundel } from "./Roundel";
import { Toast, type ToastMessage } from "./Toast";
import { type LineDone, useProgress } from "./useProgress";

const JourneyModal = dynamic(() => import("./Journey").then((module) => module.JourneyModal));
const TracksModal = dynamic(() => import("./TracksModal").then((module) => module.TracksModal));

const RIDE_LINES = rideOrder(CURRICULUM);
const COLOURS = Object.fromEntries(CURRICULUM.lines.map((line) => [line.id, TFL_COLOURS[line.tfl]]));
const LITE_INTRO_MS = 1400;
const TOAST_DELAY_MS = 700;
const TOAST_MS = 4200;
const MAX_TRAINS = 22;
const FORWARD_KEYS = ["ArrowRight", "ArrowDown"];
const BACKWARD_KEYS = ["ArrowLeft", "ArrowUp"];

function LoadedTracker({ initialProgress }: { initialProgress: Progress }) {
  const layout = useMemo(() => computeLayout(CURRICULUM), []);
  const schedule = useMemo(() => introSchedule(CURRICULUM, layout), [layout]);
  const mapRef = useRef<TubeMapHandle | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverLineId, setHoverLineId] = useState<string | null>(null);
  const [pinnedLineId, setPinnedLineId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [dialog, setDialog] = useState<DialogMessage | null>(null);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [tracksFromMenu, setTracksFromMenu] = useState(false);
  const [intro, setIntro] = useState(true);
  // Drawing every line in animates hundreds of SVG shapes, and each frame
  // paints the whole map. A phone fades the finished map in instead.
  const lite = useMemo(
    () => typeof globalThis.window !== "undefined" && globalThis.matchMedia("(pointer: coarse)").matches,
    [],
  );

  const celebrate = useCallback((done: LineDone) => {
    setTimeout(() => setToast({ ...done, key: Date.now() }), TOAST_DELAY_MS);
  }, []);
  const {
    progress,
    saveError,
    setStatus,
    toggleResource,
    toggleDeliverable,
    toggleSkill,
    toggleTrack,
    toggleAllTracks,
    settleTracks,
    markAllRead,
    clear,
    replaceProgress,
  } = useProgress(initialProgress, celebrate);

  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), lite ? LITE_INTRO_MS : schedule.total + 1500);
    return () => clearTimeout(timer);
  }, [schedule.total, lite]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const focusLineId = hoverLineId ?? pinnedLineId;
  const pinnedLine = pinnedLineId ? (findLine(CURRICULUM, pinnedLineId) ?? null) : null;
  const selected = useMemo(() => (selectedId ? findStation(CURRICULUM, selectedId) : null), [selectedId]);
  const panelOpen = Boolean(selected || pinnedLine);

  const sums = useMemo(() => totals(CURRICULUM, progress), [progress]);
  const days = useMemo(() => readDays(progress), [progress]);
  const here = useMemo(() => nextStop(CURRICULUM, progress), [progress]);
  const trainCount = sums.all.done > 0 ? Math.min(MAX_TRAINS, 2 + Math.floor(sums.all.done / 4)) : 0;
  const progressByLine = useMemo(
    () => Object.fromEntries(CURRICULUM.lines.map((line) => [line.id, lineProgress(line, progress)])),
    [progress],
  );
  const nextIds = useMemo(
    () => Object.fromEntries(CURRICULUM.lines.map((line) => [line.id, nextOnLine(line, progress)?.id ?? null])),
    [progress],
  );
  const completeSourceIds = useMemo(
    () =>
      new Set(
        allStations(CURRICULUM)
          .filter((station) => isSourceComplete(CURRICULUM, station, progress.resources))
          .map(({ id }) => id),
      ),
    [progress],
  );

  // The map asks for specialisations once, after the opening flight. Closing
  // the picker counts as an answer, so it never asks again.
  const promptTracks = useMemo(() => !intro && chooseDue(CURRICULUM, progress), [progress, intro]);
  const tracksShown = promptTracks || tracksFromMenu;
  const closeTracks = useCallback(() => {
    settleTracks();
    setTracksFromMenu(false);
  }, [settleTracks]);
  const closeJourney = useCallback(() => setJourneyOpen(false), []);
  const closeDialog = useCallback(() => setDialog(null), []);

  const select = useCallback((id: string | null, fly = false) => {
    setSelectedId(id);
    if (!id) return;
    const lineId = findStation(CURRICULUM, id)?.line.id ?? null;
    setPinnedLineId((pinned) => (pinned && lineId ? lineId : pinned));
    if (fly) setTimeout(() => mapRef.current?.flyToStation(id), 120);
  }, []);
  const pinLine = useCallback((id: string | null) => {
    setPinnedLineId(id);
    if (id) mapRef.current?.flyToLine(id);
  }, []);
  const pickLine = useCallback(
    (id: string) => {
      setSelectedId(null);
      pinLine(id);
    },
    [pinLine],
  );
  const closePanel = useCallback(() => {
    setSelectedId(null);
    setPinnedLineId(null);
  }, []);

  const exportProgress = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rlonrails-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importProgress = async (file: File) => {
    const imported = parsedProgress(CURRICULUM, await file.text());
    if (imported) replaceProgress(imported);
    else setDialog({ title: "Import failed", body: "That file is not an RL on Rails progress export." });
  };
  const confirmMarkAllRead = () =>
    setDialog({
      title: "Mark everything as read?",
      body: "Every station and every resource will be marked as read. Export first if you want a backup.",
      confirmLabel: "Mark all read",
      onConfirm: markAllRead,
    });
  const confirmClear = () =>
    setDialog({
      title: "Clear all progress?",
      body: "Every status and tick will be removed. Export first if you want a backup.",
      confirmLabel: "Clear progress",
      danger: true,
      onConfirm: clear,
    });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const isTyping = event.target instanceof HTMLElement && event.target.matches("input");
      const isCovered = Boolean(dialog) || journeyOpen || tracksShown;
      if (isTyping || isCovered) return;
      if (event.key === "Escape") {
        closePanel();
        return;
      }
      if (!selected) return;

      const { station, line } = selected;
      const step = Number(FORWARD_KEYS.includes(event.key)) - Number(BACKWARD_KEYS.includes(event.key));
      if (step) {
        const neighbour = line.stations[line.stations.indexOf(station) + step];
        if (neighbour) select(neighbour.id, true);
        event.preventDefault();
      } else if (event.key === " " || event.key === "Enter") {
        setStatus(station, line, isRead(progress, station.id) ? "unread" : "read");
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, progress, select, setStatus, dialog, journeyOpen, tracksShown, closePanel]);

  const panelView: PanelView = useMemo(() => {
    if (!selected) return { station: null, line: pinnedLine, parts: [], connections: [], missing: [] };

    const { station, line } = selected;
    const connections = CURRICULUM.links.flatMap(([from, to]): Connection[] => {
      if (from !== station.id && to !== station.id) return [];
      const isOutgoing = from === station.id;
      const other = findStation(CURRICULUM, isOutgoing ? to : from);
      if (!other) return [];
      return [{ ...other, direction: isOutgoing ? "to" : "from", read: isRead(progress, other.station.id) }];
    });
    return {
      station,
      line,
      parts: partsOf(CURRICULUM, station.id),
      connections,
      missing: missingPrereqs(CURRICULUM, station, progress),
    };
  }, [selected, pinnedLine, progress]);

  return (
    <div
      className={cx(
        "relative grid h-full grid-rows-[1fr_auto] bg-paper text-ink",
        intro && (lite ? "intro-lite" : "intro"),
        panelOpen && "panel-open",
      )}
    >
      <main className="relative min-h-0 overflow-hidden">
        <section className="map-wrap relative h-full overflow-hidden">
          <FloatingBar
            days={days}
            onJourney={() => setJourneyOpen(true)}
            menu={{
              totals: sums,
              trainCount,
              lines: RIDE_LINES,
              progressByLine,
              focusLineId,
              tracks: progress.tracks,
              onChooseTracks: () => setTracksFromMenu(true),
              onHoverLine: setHoverLineId,
              onPickLine: pickLine,
              onExport: exportProgress,
              onImport: importProgress,
              onReset: confirmClear,
              onSelectAll: confirmMarkAllRead,
            }}
          />
          <TubeMap
            ref={mapRef}
            layout={layout}
            schedule={schedule}
            hereId={here?.id ?? null}
            nextIds={nextIds}
            completeSourceIds={completeSourceIds}
            progress={progress}
            colours={COLOURS}
            selectedId={selectedId}
            focusLineId={focusLineId}
            trainCount={trainCount}
            intro={intro && !lite}
            lite={lite}
            panelRef={panelRef}
            panelOpen={panelOpen}
            onSelect={select}
            onPinLine={pinLine}
          />
        </section>
        <StationPanel
          ref={panelRef}
          view={panelView}
          progress={progress}
          saveError={saveError}
          onStatus={(status) => selected && setStatus(selected.station, selected.line, status)}
          onSkill={(skill) => selected && toggleSkill(selected.station, selected.line, skill)}
          onToggleDeliverable={(id) => selected && toggleDeliverable(selected.station, selected.line, id)}
          onToggleResource={(id) => {
            const owner = findResource(CURRICULUM, id);
            if (owner) toggleResource(owner.station, owner.line, id);
          }}
          onSelect={(id) => select(id, true)}
          onClose={closePanel}
        />
      </main>
      <JourneyStrip
        lines={RIDE_LINES}
        progressByLine={progressByLine}
        focusLineId={focusLineId}
        onHover={setHoverLineId}
        onPick={pickLine}
      />
      <Toast toast={toast} />
      {dialog ? <Dialog dialog={dialog} onClose={closeDialog} /> : null}
      {journeyOpen ? <JourneyModal progress={progress} onClose={closeJourney} /> : null}
      {tracksShown ? (
        <TracksModal
          prompted={promptTracks}
          tracks={progress.tracks}
          onToggle={toggleTrack}
          onAll={toggleAllTracks}
          onDone={closeTracks}
        />
      ) : null}
    </div>
  );
}

/**
 * The map with the reader's progress on it. Progress lives in the browser, so
 * the server sends an empty map. The saved copy is read once, because a
 * subscription to it would draw everything twice on every save.
 */
export function Tracker() {
  const loaded = useSyncExternalStore<boolean>(
    progressStore.subscribe,
    () => true,
    () => false,
  );
  if (loaded) return <LoadedTracker initialProgress={progressStore.getSnapshot()} />;

  return (
    <div className="grid h-full grid-rows-[1fr_auto]">
      <div className="map-wrap relative">
        <nav
          aria-label="About RL on Rails"
          className="absolute top-[calc(1rem+var(--safe-top))] left-[calc(1rem+var(--safe-left))] flex h-[60px] max-w-[calc(100%-2rem-var(--safe-left)-var(--safe-right))] items-center gap-3 rounded-full bg-tfl-blue pr-2.5 pl-2 text-white shadow-[0_10px_30px_rgba(0,25,168,.28),inset_0_-3px_0_#E32017]"
        >
          <Roundel className="size-11 flex-none" />
          <span className="whitespace-nowrap text-[19px] lowercase tracking-[0.07em]">RL on Rails</span>
          <CurriculumHelpLink />
        </nav>
      </div>
      <div className="h-[calc(84px+var(--safe-bottom))] border-rule border-t bg-surface" />
    </div>
  );
}
