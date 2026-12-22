import { useSyncExternalStore } from "react";

const subscribe = () => () => {}; // nothing to listen to: the value never changes after hydration

// false while React is hydrating server HTML, true afterwards (and on every
// client-side navigation). During hydration React uses the server snapshot
// (the third argument), so the first render matches the HTML from the server.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true, // in the browser, after hydration
    () => false // on the server, and while hydrating
  );
}
