import { XMarkIcon } from "@heroicons/react/16/solid";
import { type ReactNode, useId } from "react";
import { cx } from "@/lib/cx";
import { SectionHeading } from "../SectionHeading";

/**
 * The frame around the menu. It hangs off the bar as a dropdown. On a landscape
 * phone there is no height left under the bar, so there it is a modal.
 */
export function MenuShell({
  modal,
  onDismiss,
  children,
}: {
  modal: boolean;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const box = "rounded-2xl border border-rule bg-surface p-4 text-ink";
  if (!modal) {
    return (
      <div
        className={cx(
          "panel-enter mt-2 grid max-h-[calc(100dvh-12.5rem-var(--safe-top)-var(--safe-bottom))] w-[560px] max-w-[calc(100vw-2rem-var(--safe-left)-var(--safe-right))] grid-cols-1 gap-4 overflow-y-auto overscroll-contain shadow-[0_18px_50px_rgba(0,0,0,.18)] sm:grid-cols-[1fr_200px]",
          box,
        )}
      >
        {children}
      </div>
    );
  }
  return (
    <div
      className="dialog-backdrop fixed inset-0 flex items-center justify-center bg-ink/40 pt-[calc(0.75rem+var(--safe-top))] pr-[calc(0.75rem+var(--safe-right))] pb-[calc(0.75rem+var(--safe-bottom))] pl-[calc(0.75rem+var(--safe-left))]"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx(
          "dialog-enter flex h-full w-[560px] max-w-full flex-col shadow-[0_24px_70px_rgba(0,0,0,.32)]",
          box,
        )}
      >
        <header className="mb-3 flex flex-none items-center justify-between">
          <SectionHeading id={titleId}>Menu</SectionHeading>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close the menu"
            className="-my-1 -mr-1 flex size-8 items-center justify-center rounded-full bg-tint text-ink-soft transition hover:bg-tint-strong hover:text-ink"
          >
            <XMarkIcon className="size-4" />
          </button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain sm:flex-row sm:overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
