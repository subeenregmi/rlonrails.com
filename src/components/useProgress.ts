import { useCallback, useRef, useState } from "react";
import { allStations, CURRICULUM, isTrackLine, type Line, type Station } from "@/lib/curriculum";
import {
  emptyProgress,
  lineProgress,
  type Progress,
  SKILLS,
  type Skill,
  type StationProgress,
  type Status,
  stationProgress,
  suggestStatus,
} from "@/lib/progress";
import { saveProgress } from "@/lib/storage";

export interface LineDone {
  line: Line;
  /** "route" when the stops your route asks for are done, "explored" when every station is read. */
  kind: "route" | "explored";
  remaining: number;
}

const TRACK_IDS = CURRICULUM.lines.filter(isTrackLine).map((line) => line.id);

const toggled = <T>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

const withStatus = (current: StationProgress, status: Status): StationProgress => {
  const readAt: Record<Status, string | null> = {
    unread: null,
    reading: current.readAt,
    read: current.readAt ?? new Date().toISOString(),
  };
  return { ...current, status, readAt: readAt[status] };
};

/** The reader's progress, and every way to change it. Each change is saved to the browser at once. */
export function useProgress(initial: Progress, onLineDone: (done: LineDone) => void) {
  const [progress, setProgress] = useState(initial);
  const [saveError, setSaveError] = useState(false);
  const latestRef = useRef(initial);

  const replaceProgress = useCallback((updated: Progress) => {
    latestRef.current = updated;
    setProgress(updated);
    try {
      saveProgress(updated);
      setSaveError(false);
    } catch (error) {
      console.error("save failed", error);
      setSaveError(true);
    }
  }, []);

  const replaceStation = useCallback(
    (station: Station, line: Line, value: StationProgress, resources = latestRef.current.resources) => {
      const current = latestRef.current;
      const updated: Progress = {
        ...current,
        stations: { ...current.stations, [station.id]: { ...value, updatedAt: new Date().toISOString() } },
        resources,
      };
      replaceProgress(updated);

      const before = lineProgress(line, current);
      const after = lineProgress(line, updated);
      const remaining = after.total - after.read;
      if (!before.explored && after.explored) onLineDone({ line, kind: "explored", remaining });
      else if (!before.complete && after.complete) onLineDone({ line, kind: "route", remaining });
    },
    [replaceProgress, onLineDone],
  );

  /** A status is what the reader claims, so it never changes which resources are ticked. */
  const setStatus = useCallback(
    (station: Station, line: Line, status: Status) =>
      replaceStation(station, line, withStatus(stationProgress(latestRef.current, station.id), status)),
    [replaceStation],
  );

  const toggleResource = useCallback(
    (station: Station, line: Line, resourceId: string) => {
      const current = latestRef.current;
      const { [resourceId]: wasTicked, ...others } = current.resources;
      const resources = wasTicked ? others : { ...others, [resourceId]: true };
      const existing = stationProgress(current, station.id);
      const status = suggestStatus(station, current, resources, existing.deliverables);
      replaceStation(station, line, withStatus(existing, status), resources);
    },
    [replaceStation],
  );

  const toggleDeliverable = useCallback(
    (station: Station, line: Line, deliverableId: string) => {
      const current = latestRef.current;
      const existing = stationProgress(current, station.id);
      const deliverables = toggled(existing.deliverables, deliverableId);
      const status = suggestStatus(station, current, current.resources, deliverables);
      replaceStation(station, line, { ...withStatus(existing, status), deliverables });
    },
    [replaceStation],
  );

  const toggleSkill = useCallback(
    (station: Station, line: Line, skill: Skill) => {
      const existing = stationProgress(latestRef.current, station.id);
      replaceStation(station, line, { ...existing, skills: toggled(existing.skills, skill) });
    },
    [replaceStation],
  );

  const toggleTrack = useCallback(
    (lineId: string) => replaceProgress({ ...latestRef.current, tracks: toggled(latestRef.current.tracks, lineId) }),
    [replaceProgress],
  );

  const toggleAllTracks = useCallback(() => {
    const hasAll = latestRef.current.tracks.length === TRACK_IDS.length;
    replaceProgress({ ...latestRef.current, tracks: hasAll ? [] : TRACK_IDS });
  }, [replaceProgress]);

  /** Record that the reader has answered, also when the answer is no track at all. The map then stops asking. */
  const settleTracks = useCallback(
    () => replaceProgress({ ...latestRef.current, tracksAt: new Date().toISOString() }),
    [replaceProgress],
  );

  const markAllRead = useCallback(() => {
    const now = new Date().toISOString();
    const stations = allStations(CURRICULUM);
    const readStation = (station: Station): StationProgress => ({
      status: "read",
      readAt: stationProgress(latestRef.current, station.id).readAt ?? now,
      updatedAt: now,
      skills: [...SKILLS],
      deliverables: station.deliverables?.map(({ id }) => id) ?? [],
    });
    replaceProgress({
      stations: Object.fromEntries(stations.map((station) => [station.id, readStation(station)])),
      resources: Object.fromEntries(stations.flatMap(({ resources }) => resources.map(({ id }) => [id, true]))),
      tracks: TRACK_IDS,
      tracksAt: now,
    });
  }, [replaceProgress]);

  const clear = useCallback(() => replaceProgress(emptyProgress()), [replaceProgress]);

  return {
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
  };
}
