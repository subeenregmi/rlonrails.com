"use client";

import { CalendarDaysIcon, ChevronDownIcon } from "@heroicons/react/16/solid";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";
import { CurriculumHelpLink } from "../CurriculumHelpLink";
import { MiniHeatmap } from "../Heatmap";
import { Roundel } from "../Roundel";
import { Menu, type MenuProps } from "./Menu";
import { MenuShell } from "./MenuShell";

interface FloatingBarProps {
  days: Record<string, number>;
  menu: MenuProps;
  onJourney: () => void;
}

// The same query folds the bar in globals.css. Here it only decides what a tap does.
const COMPACT = "(orientation: landscape) and (max-height: 540px)";

let compactQuery: MediaQueryList | null = null;
const query = () => {
  compactQuery ??= globalThis.matchMedia(COMPACT);
  return compactQuery;
};

function useCompact() {
  const subscribe = useCallback((notify: () => void) => {
    query().addEventListener("change", notify);
    return () => query().removeEventListener("change", notify);
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => query().matches,
    () => false,
  );
}

export function FloatingBar({ days, menu, onJourney }: FloatingBarProps) {
  const { all, route } = menu.totals;
  const [open, setOpen] = useState(false);
  const [barOpen, setBarOpen] = useState(false);
  const compact = useCompact();
  const modal = compact && open;
  const rootRef = useRef<HTMLDivElement>(null);
  const fold = useCallback(() => {
    setOpen(false);
    setBarOpen(false);
  }, []);

  useEffect(() => {
    if (!open && !barOpen) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) fold();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") fold();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, barOpen, fold]);

  return (
    <div
      ref={rootRef}
      className={cx(
        "floating-bar absolute top-[calc(1rem+var(--safe-top))] left-[calc(1rem+var(--safe-left))] max-w-[calc(100%-2rem-var(--safe-left)-var(--safe-right))]",
        modal ? "z-30" : "z-20",
        barOpen && "bar-open",
      )}
    >
      <div className="bar-pill flex h-[60px] w-fit items-center gap-1.5 rounded-full bg-tfl-blue pr-2.5 pl-2 text-white shadow-[0_10px_30px_rgba(0,25,168,.28),inset_0_-3px_0_#E32017] sm:gap-3.5">
        <button
          type="button"
          className="bar-badge flex-none rounded-full"
          onClick={() => {
            setBarOpen((v) => !v);
            setOpen(false);
          }}
          aria-expanded={compact ? barOpen : undefined}
          aria-label={compact ? (barOpen ? "Hide the controls" : "Show the controls") : undefined}
          aria-hidden={compact ? undefined : true}
          tabIndex={compact ? undefined : -1}
        >
          <Roundel className="size-11 flex-none drop-shadow-[0_2px_3px_rgba(0,0,0,.3)]" />
        </button>
        <div className="bar-reveal">
          <div className="bar-rest flex items-center gap-1.5 sm:gap-3.5">
            <p className="hidden whitespace-nowrap text-[19px] lowercase leading-none tracking-[0.07em] sm:block">
              rl on rails
            </p>
            <span className="hidden h-6 w-px bg-white/25 sm:block" />
            <div
              className="flex flex-none items-center gap-2 text-[12.5px]"
              title={`${route.done} of ${route.total} stations on your route · ${all.done} of ${all.total} on the whole map`}
            >
              <div className="hidden h-2 w-16 overflow-hidden rounded-full bg-white/20 sm:w-24 min-[480px]:block">
                <div
                  className={cx(
                    "progress-fill h-full rounded-full transition-[width] duration-700",
                    route.done >= route.total && "rainbow",
                  )}
                  style={{ width: `${(100 * route.done) / route.total}%` }}
                />
              </div>
              <span className="whitespace-nowrap">
                {route.done} / {route.total}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                fold();
                onJourney();
              }}
              title="Your journey"
              className="flex h-9 flex-none items-center rounded-full bg-white/12 px-2 transition hover:bg-white/25 sm:px-2.5"
            >
              <CalendarDaysIcon className="size-5 min-[400px]:hidden" />
              <span className="hidden min-[400px]:block">
                <MiniHeatmap days={days} />
              </span>
            </button>
            <CurriculumHelpLink />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-haspopup={compact ? "dialog" : undefined}
              className={cx(
                "flex h-9 flex-none items-center gap-1.5 rounded-full px-2.5 text-[13px] transition sm:px-3.5",
                open ? "bg-white text-[#111]" : "bg-white/12 hover:bg-white/25",
              )}
            >
              Menu <ChevronDownIcon className={cx("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <MenuShell modal={modal} onDismiss={fold}>
          <Menu {...menu} modal={modal} onClose={fold} />
        </MenuShell>
      ) : null}
    </div>
  );
}
