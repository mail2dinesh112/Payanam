import { useSyncExternalStore } from "react";

/*
 * Global API loader state.
 * Counts in-flight requests; the loader appears only if a request takes
 * longer than SHOW_DELAY (no flicker on fast calls) and, once shown,
 * stays at least MIN_VISIBLE so it never just blinks.
 */
const SHOW_DELAY = 300;
const MIN_VISIBLE = 600;

let pending = 0;
let visible = false;
let shownAt = 0;
let showTimer = null;
const listeners = new Set();

const emit = () => listeners.forEach((l) => l());
const setVisible = (v) => {
  if (visible === v) return;
  visible = v;
  if (v) shownAt = Date.now();
  emit();
};

export function startRequest() {
  pending += 1;
  if (pending === 1 && !visible) {
    showTimer = setTimeout(() => pending > 0 && setVisible(true), SHOW_DELAY);
  }
}

export function endRequest() {
  pending = Math.max(0, pending - 1);
  if (pending > 0) return;
  clearTimeout(showTimer);
  const wait = Math.max(0, MIN_VISIBLE - (Date.now() - shownAt));
  setTimeout(() => pending === 0 && setVisible(false), visible ? wait : 0);
}

export function useApiLoading() {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    () => visible
  );
}

/*
 * Axios wiring — call once with your axios instance.
 * Skip the loader for a call with: api.get(url, { skipLoader: true })
 */
export function attachLoader(api) {
  api.interceptors.request.use((config) => {
    if (!config.skipLoader) startRequest();
    return config;
  });
  api.interceptors.response.use(
    (res) => {
      if (!res.config.skipLoader) endRequest();
      return res;
    },
    (err) => {
      if (!err.config?.skipLoader) endRequest();
      return Promise.reject(err);
    }
  );
  return api;
}

/*
 * fetch users: wrap calls instead.
 *   const data = await withLoader(fetch("/api/trips").then(r => r.json()));
 */
export async function withLoader(promise) {
  startRequest();
  try {
    return await promise;
  } finally {
    endRequest();
  }
}
