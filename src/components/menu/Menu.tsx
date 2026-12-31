"use client";

import { useRef } from "react";
import type { Line } from "@/lib/curriculum";
import { cx } from "@/lib/cx";
import { type LineProgress, lineTally, type Totals } from "@/lib/progress";
import { TFL_COLOURS } from "@/lib/tfl";
import { LineChip } from "../LineChip";
import { SectionHeading } from "../SectionHeading";
import { Tick } from "../Tick";

export interface MenuProps {
  totals: Totals;
  trainCount: number;
  lines: Line[];
  progressByLine: Record<string, LineProgress>;
  focusLineId: string | null;
  tracks: string[];
  onChooseTracks: () => void;
  onHoverLine: (id: string | null) => void;
  onPickLine: (id: string) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  onSelectAll: () => void;
}

const tool =
  "rounded-full bg-tint px-3 py-1.5 text-[13px] text-ink transition hover:bg-tint-strong active:translate-y-px";

export function Menu({
  totals,
  trainCount,
  lines,
  progressByLine,
  focusLineId,
  tracks,
  modal,
  onClose,
  onChooseTracks,
  onHoverLine,
  onPickLine,
  onExport,
  onImport,
  onReset,
  onSelectAll,
}: MenuProps & { modal: boolean; onClose: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const chosen = lines.filter((line) => tracks.includes(line.id));
  const chosenTracks =
    totals.track.total > 0 ? (
      `${totals.track.done} / ${totals.track.total}`
    ) : (
      <span className="text-ink-faint">None picked</span>
    );
  const counts = [
    { label: "Core", value: `${totals.core.done} / ${totals.core.total}` },
    { label: "Chosen tracks", value: chosenTracks },
    { label: "Exercises", value: `${totals.exercise.done} / ${totals.exercise.total}` },
    {
      label: "Reference",
      value: `${totals.reference.done} / ${totals.reference.total}`,
      hint: "Reference stations stay off every route",
    },
    { label: "Implemented", value: totals.implemented },
    { label: "Investigated", value: totals.investigated },
    { label: "Explored", value: `${totals.all.done} / ${totals.all.total}` },
    { label: "Resources", value: `${totals.resources.done} / ${totals.resources.total}` },
    { label: "Trains running", value: trainCount },
  ];

  return (
    <>
      <section
        className={cx(
          modal
            ? "sm:min-h-0 sm:flex-1"
            : "max-h-[40dvh] overflow-y-auto sm:relative sm:max-h-none sm:overflow-visible",
        )}
      >
        <div
          className={cx("pr-1", modal ? "sm:h-full sm:overflow-y-auto" : "sm:absolute sm:inset-0 sm:overflow-y-auto")}
        >
          <SectionHeading className="mb-2">Lines</SectionHeading>
          <ul className="flex flex-col gap-0.5">
            {lines.map((line) => {
              const tally = lineTally(progressByLine[line.id]);
              const colour = TFL_COLOURS[line.tfl];
              return (
                <li key={line.id}>
                  <button
                    type="button"
                    onMouseEnter={() => onHoverLine(line.id)}
                    onMouseLeave={() => onHoverLine(null)}
                    onClick={() => {
                      onPickLine(line.id);
                      onClose();
                    }}
                    className={cx(
                      "grid w-full cursor-pointer grid-cols-[6px_1fr_auto] items-center gap-x-2.5 gap-y-1 rounded-lg px-2 py-1.5 text-left transition hover:bg-tint",
                      focusLineId === line.id && "bg-tint",
                    )}
                  >
                    <span className="h-7 w-1.5 rounded" style={{ background: colour }} />
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-1.5 text-[13px] leading-tight">
                        <span className="truncate">{line.name}</span>
                        {tally.complete ? <Tick className="size-3.5 flex-none" style={{ color: colour }} /> : null}
                        {line.track && tracks.includes(line.id) && (
                          <span className="flex-none rounded-full bg-tint-strong px-1.5 py-px text-[9.5px] text-ink-soft uppercase tracking-[0.06em]">
                            Chosen
                          </span>
                        )}
                      </div>
                      <div className="truncate text-[10.5px] text-ink-faint">
                        {line.phase}
                        {tally.note ? ` · ${tally.note}` : null}
                      </div>
                    </div>
                    <div className="text-[12px] text-ink-soft tabular-nums" title={tally.title}>
                      {tally.done} / {tally.need}
                    </div>
                    <div className="relative col-start-2 col-end-4 h-1 overflow-hidden rounded-full bg-bar">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700"
                        style={{ width: `${100 * tally.fraction}%`, background: colour }}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        className={cx("flex flex-col gap-4", modal && "sm:min-h-0 sm:w-[200px] sm:flex-none sm:overflow-y-auto")}
      >
        <div>
          <SectionHeading className="mb-2">Progress</SectionHeading>
          <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-[12.5px]">
            {counts.flatMap(({ label, value, hint }) => [
              <dt key={`${label} name`} className="text-ink-soft" title={hint}>
                {label}
              </dt>,
              <dd key={`${label} value`} className="text-right">
                {value}
              </dd>,
            ])}
          </dl>
        </div>
        <div>
          <SectionHeading className="mb-1">Your route</SectionHeading>
          <p className="mb-2 text-[11.5px] text-ink-faint leading-snug">
            Core stations and the exercises on the spine are for everyone. Specialisations are the rest: choose the ones
            you mean to do and their stations join your route. Reference stations stay off every route, so the route
            count is smaller than the map. The map asks once, after the research sampler.
          </p>
          <div className="mb-2 flex flex-wrap gap-1">
            {chosen.length === 0 ? (
              <span className="text-[11.5px] text-ink-faint">None chosen yet</span>
            ) : (
              chosen.map((line) => <LineChip key={line.id} line={line} />)
            )}
          </div>
          <button
            type="button"
            className={tool}
            onClick={() => {
              onClose();
              onChooseTracks();
            }}
          >
            {chosen.length === 0 ? "Choose specialisations" : "Change specialisations"}
          </button>
        </div>
        <div>
          <SectionHeading className="mb-2">Data</SectionHeading>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={tool} onClick={onExport}>
              Export
            </button>
            <button type="button" className={tool} onClick={() => fileRef.current?.click()}>
              Import
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImport(f);
                e.target.value = "";
              }}
            />
            {process.env.NODE_ENV !== "production" && (
              <button
                type="button"
                className={tool}
                onClick={() => {
                  onClose();
                  onSelectAll();
                }}
                title="Mark every station and resource as read"
              >
                Select all
              </button>
            )}
            <button
              type="button"
              className={`${tool} hover:bg-tfl-red hover:text-white`}
              onClick={() => {
                onClose();
                onReset();
              }}
            >
              Reset
            </button>
          </div>
        </div>
        <p className="text-[11px] text-ink-faint leading-snug">
          Scroll to pan, pinch or ⌘-scroll to zoom, drag to move. Arrow keys move along a line, space marks a station
          read.
        </p>
        <div className="mt-auto flex items-center justify-end gap-3 border-rule border-t pt-3 text-[11px] text-ink-faint">
          <span>
            Created by{" "}
            <a
              href="https://subeenregmi.com"
              target="_blank"
              rel="noreferrer noopener"
              className="text-ink-soft underline-offset-2 hover:text-ink hover:underline"
            >
              subeenregmi.com
            </a>
          </span>
          <a
            href="https://github.com/subeenregmi/rlonrails.com"
            target="_blank"
            rel="noreferrer noopener"
            title="GitHub"
            className="flex size-7 items-center justify-center rounded-full bg-tint text-ink-soft hover:bg-tint-strong hover:text-ink"
          >
            <span className="sr-only">GitHub</span>
            <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
            </svg>
          </a>
        </div>
      </section>
    </>
  );
}
