import { XMarkIcon } from "@heroicons/react/20/solid";
import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";

export function CloseButton({
  className,
  style,
  onClose,
}: {
  className: string;
  style?: CSSProperties;
  onClose: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClose}
      title="Close (Esc)"
      className={cx(
        "absolute flex size-10 items-center justify-center rounded-full bg-black/15 hover:bg-black/30",
        className,
      )}
      style={style}
    >
      <XMarkIcon className="size-5" />
    </button>
  );
}
