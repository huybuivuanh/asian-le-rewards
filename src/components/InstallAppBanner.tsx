import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { dismissedRecently, GetAppBar, rememberDismissed } from "./GetAppBar";

const DISMISS_KEY = "installBannerDismissedAt";

/** Chrome's install event (not in the TS DOM types). */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    /** Saved by the inline script in public/index.html, which can run before
     * React loads (the browser fires the event only once per page load). */
    __installPrompt?: InstallPromptEvent | null;
  }
}

/**
 * Web only, Android only: an "Install" bar that opens the browser's install
 * popup (adds the app icon to the home screen, see public/manifest.webmanifest).
 * Only shows when the browser offers installing — Chrome, Samsung Internet,
 * Edge — so it stays hidden in Firefox, in-app browsers (Facebook, QR
 * scanners) and once the app is installed.
 */
export function InstallAppBanner() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    if (Platform.OS !== "web" || !/Android/.test(navigator.userAgent)) return;
    if (dismissedRecently(DISMISS_KEY)) return;

    const pick = () => setPrompt(window.__installPrompt ?? null);
    const installed = () => {
      window.__installPrompt = null;
      setPrompt(null);
    };
    pick(); // event may have fired before this mounted
    window.addEventListener("installpromptready", pick);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("installpromptready", pick);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  if (!prompt) return null;

  const install = async () => {
    await prompt.prompt();
    // A prompt can only be used once; the browser fires a new event if the
    // customer cancels and can install later.
    window.__installPrompt = null;
    setPrompt(null);
  };

  return (
    <GetAppBar
      title="Install the Asian Le Rewards app"
      detail="Adds it to your home screen"
      action="Install"
      onAction={install}
      onDismiss={() => {
        rememberDismissed(DISMISS_KEY);
        setPrompt(null);
      }}
    />
  );
}
