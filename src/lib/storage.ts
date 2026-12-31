import { CURRICULUM } from "./curriculum";
import { emptyProgress, type Progress, parsedProgress } from "./progress";

const STORAGE_KEY = "rl-underground.progress";

function readStorage(): Progress {
  try {
    const saved = globalThis.localStorage.getItem(STORAGE_KEY);
    return (saved && parsedProgress(CURRICULUM, saved)) || emptyProgress();
  } catch {
    return emptyProgress();
  }
}

let cached: Progress | null = null;
const listeners = new Set<() => void>();

export const progressStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): Progress {
    cached ??= readStorage();
    return cached;
  },
  getServerSnapshot: (): Progress | null => null,
};

export function saveProgress(progress: Progress) {
  globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  cached = progress;
  for (const listener of listeners) listener();
}
