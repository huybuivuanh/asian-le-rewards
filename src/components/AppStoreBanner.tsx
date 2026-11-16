import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { db } from "@/lib/firebase";
import { dismissedRecently, GetAppBar, rememberDismissed } from "./GetAppBar";

const DISMISS_KEY = "appStoreBannerDismissedAt";

/** iPhone / iPad browsers. iPads report a Mac user agent, so a Mac with a
 * touchscreen counts as an iPad. */
function isIOSBrowser(): boolean {
  if (Platform.OS !== "web" || typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return (
    /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  );
}

/**
 * Web only, iPhone/iPad only: a bar at the top pointing to the App Store app.
 * The link is `iosUpdateUrl` in `appConfig/rewardsVersion` (same one the force
 * update uses); nothing shows if it's missing or can't be read. Android web
 * customers get InstallAppBanner instead.
 */
export function AppStoreBanner() {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isIOSBrowser() || dismissedRecently(DISMISS_KEY)) return;
    let cancelled = false;
    getDoc(doc(db, "appConfig", "rewardsVersion"))
      .then((snap) => {
        const link = snap.data()?.iosUpdateUrl;
        if (!cancelled && typeof link === "string" && link) setUrl(link);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!url) return null;

  return (
    <GetAppBar
      title="Get the Asian Le Rewards app"
      detail="Free on the App Store"
      action="Open"
      onAction={() => window.location.assign(url)}
      onDismiss={() => {
        rememberDismissed(DISMISS_KEY);
        setUrl(null);
      }}
    />
  );
}
