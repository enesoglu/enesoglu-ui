import { useEffect, useState } from "react";
import type { AppName } from "../brand/app-shape";

export const apps: AppName[] = ["enesoglu", "rolla", "receipt", "qr", "cv", "relay"];

/** The phone view shows the same page in a frame; there the shell is left out. */
export const inFrame = new URLSearchParams(location.search).has("frame");

const appKey = "enesoglu-ui-app";

function storedApp(): AppName {
  try {
    const stored = localStorage.getItem(appKey) as AppName;
    if (apps.includes(stored)) return stored;
  } catch {
    /* storage blocked: the first colour */
  }
  return "rolla";
}

/** The app colour: `data-app` on `<html>`, so windows and lists follow it. */
export function useApp() {
  const [app, setApp] = useState(storedApp);
  useEffect(() => {
    document.documentElement.dataset.app = app;
    try {
      localStorage.setItem(appKey, app);
    } catch {
      /* the choice just is not remembered */
    }
  }, [app]);
  return [app, setApp] as const;
}

const readRoute = () => location.hash.replace(/^#\/?/, "");

/** The route is in the hash, so any static host can serve the showcase. */
export function useRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const read = () => setRoute(readRoute());
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return route;
}
